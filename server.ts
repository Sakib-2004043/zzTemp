import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import { db, pool } from './src/db/index.ts';
import { students, studentActivities, exams, payments } from './src/db/schema.ts';
import { eq, desc } from 'drizzle-orm';
import { generateActivityId, generateExamId, generatePaymentId } from './src/utils/id.ts';

// JSON database file-based store configuration
const JSON_DB_DIR = path.join(process.cwd(), 'jsondb');
const STUDENTS_JSON_PATH = path.join(JSON_DB_DIR, 'students.json');
const ACTIVITIES_JSON_PATH = path.join(JSON_DB_DIR, 'activities.json');
const EXAMS_JSON_PATH = path.join(JSON_DB_DIR, 'exams.json');
const PAYMENTS_JSON_PATH = path.join(JSON_DB_DIR, 'payments.json');

// Ensure jsondb directory exists
if (!fs.existsSync(JSON_DB_DIR)) {
  fs.mkdirSync(JSON_DB_DIR, { recursive: true });
}

function loadJsonFile(filePath: string, defaultData: any) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
      return defaultData;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`Error loading JSON file ${filePath}:`, err);
    return defaultData;
  }
}

// In-memory Fallback Database loaded/synced with JSON Database
let memoryStudents: any[] = loadJsonFile(STUDENTS_JSON_PATH, []);
let memoryExams: any[] = loadJsonFile(EXAMS_JSON_PATH, []);
let memoryPayments: any[] = loadJsonFile(PAYMENTS_JSON_PATH, []);

function saveStudentsToDisk() {
  try {
    fs.writeFileSync(STUDENTS_JSON_PATH, JSON.stringify(memoryStudents, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing students JSON:', err);
  }
}

function saveActivitiesToDisk() {
  try {
    fs.writeFileSync(ACTIVITIES_JSON_PATH, JSON.stringify(memoryActivities, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing activities JSON:', err);
  }
}

function saveExamsToDisk() {
  try {
    fs.writeFileSync(EXAMS_JSON_PATH, JSON.stringify(memoryExams, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing exams JSON:', err);
  }
}

function savePaymentsToDisk() {
  try {
    fs.writeFileSync(PAYMENTS_JSON_PATH, JSON.stringify(memoryPayments, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing payments JSON:', err);
  }
}

function normalizeActivityMarks(activity: any) {
  return {
    ...activity,
    hwMarks: activity.hwMarks !== undefined && activity.hwMarks !== null ? Number(activity.hwMarks) : null,
    cwMarks: activity.cwMarks !== undefined && activity.cwMarks !== null ? Number(activity.cwMarks) : null,
  };
}

async function migrateActivityMarkColumns() {
  await pool.query(`
    ALTER TABLE student_activities
    ALTER COLUMN hw_marks TYPE double precision USING hw_marks::double precision,
    ALTER COLUMN cw_marks TYPE double precision USING cw_marks::double precision
  `);
}
let memoryActivities: any[] = loadJsonFile(ACTIVITIES_JSON_PATH, []).map(normalizeActivityMarks);

let useInMemory = true;

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Unconditionally use the robust JSON file-based database store under jsondb/ folder
  useInMemory = true;
  console.log('📂 Unconditionally configured to use JSONDB files under /jsondb directory for CRUD operations.');

  // Body parser with support for larger backup restore payloads
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      time: new Date().toISOString(),
      databaseMode: useInMemory ? 'InMemory' : 'PostgreSQL'
    });
  });

  // Backup Data API
  app.get('/api/backup', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (useInMemory) {
        return res.json({
          students: memoryStudents,
          activities: memoryActivities,
          exams: memoryExams,
          payments: memoryPayments,
          exportedAt: new Date().toISOString(),
          version: 'TutorHQ-JSON-1.0'
        });
      }

      const allStudents = await db.select().from(students);
      const allActivities = await db.select().from(studentActivities);
      const allExams = await db.select().from(exams);
      const allPayments = await db.select().from(payments);

      res.json({
        students: allStudents,
        activities: allActivities,
        exams: allExams,
        payments: allPayments,
        exportedAt: new Date().toISOString(),
        version: 'TutorHQ-JSON-1.0'
      });
    } catch (error: any) {
      console.error('Backup generation failed:', error);
      res.status(500).json({ error: 'Failed to generate JSON backup: ' + error.message });
    }
  });

  // Restore Data API
  app.post('/api/restore', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { students: restoreStudents, activities: restoreActivities, exams: restoreExams, payments: restorePayments } = req.body;

      if (!Array.isArray(restoreStudents)) {
        return res.status(400).json({ error: 'Invalid backup structure. The "students" array is mandatory.' });
      }

      if (useInMemory) {
        // Simple Deep Copy restoration
        memoryStudents = restoreStudents.map((s: any) => ({
          sid: s.sid || s.student_sid,
          name: s.name,
          college: s.college || null,
          hscBatch: s.hscBatch || s.hsc_batch || null,
          subject: s.subject || null,
          group: s.group || s.student_group || null,
          mobile: s.mobile || null,
          guardiansPhone: s.guardiansPhone || s.guardians_phone || null,
          address: s.address || null,
          createdAt: s.createdAt || s.created_at || new Date().toISOString(),
        }));

        memoryActivities = Array.isArray(restoreActivities) ? restoreActivities.map((a: any) => ({
          aid: a.aid || a.id,
          studentSid: a.studentSid || a.student_sid,
          date: a.date,
          status: a.status,
          subjectTuitioned: a.subjectTuitioned || a.subject_tuitioned || a.subject_topic || 'N/A',
          hwMarks: a.hwMarks !== undefined ? a.hwMarks : (a.hw_marks !== undefined ? a.hw_marks : (a.homework_completed_percent !== undefined ? a.homework_completed_percent : null)),
          cwMarks: a.cwMarks !== undefined ? a.cwMarks : (a.cw_marks !== undefined ? a.cw_marks : (a.marks !== undefined ? a.marks : null)),
          comment: a.comment || null,
          createdAt: a.createdAt || a.created_at || new Date().toISOString()
        })) : [];

        memoryExams = Array.isArray(restoreExams) ? restoreExams.map((e: any) => ({
          eid: e.eid || e.id,
          studentSid: e.studentSid || e.student_sid,
          date: e.date,
          subjectAndTopic: e.subjectAndTopic || e.subject_and_topic || 'N/A',
          status: e.status,
          totalMarks: e.totalMarks !== undefined ? e.totalMarks : (e.total_marks !== undefined ? e.total_marks : 100),
          obtainedMarks: e.obtainedMarks !== undefined ? e.obtainedMarks : (e.obtained_marks !== undefined ? e.obtained_marks : null),
          remarks: e.remarks || null,
          comment: e.comment || null,
          createdAt: e.createdAt || e.created_at || new Date().toISOString()
        })) : [];

        memoryPayments = Array.isArray(restorePayments) ? restorePayments.map((p: any) => ({
          pid: p.pid || p.id,
          studentSid: p.studentSid || p.student_sid,
          date: p.date,
          amount: p.amount,
          paymentMonth: p.paymentMonth || p.payment_month,
          comment: p.comment || null,
          createdAt: p.createdAt || p.created_at || new Date().toISOString()
        })) : [];

        saveStudentsToDisk();
        saveActivitiesToDisk();
        saveExamsToDisk();
        savePaymentsToDisk();

        return res.json({ success: true, message: 'In-memory backup data restored successfully.' });
      }

      // PostgreSQL transaction bulk upload
      await db.transaction(async (tx) => {
        // Clear children entries
        await tx.delete(studentActivities);
        await tx.delete(exams);
        await tx.delete(payments);
        // Clear parent entries
        await tx.delete(students);

        // Insert Students
        if (restoreStudents.length > 0) {
          const valuesToInsert = restoreStudents.map((s: any) => ({
            sid: s.sid || s.student_sid,
            name: s.name,
            college: s.college || null,
            hscBatch: s.hscBatch || s.hsc_batch || null,
            subject: s.subject || null,
            group: s.group || s.student_group || null,
            mobile: s.mobile || null,
            guardiansPhone: s.guardiansPhone || s.guardians_phone || null,
            address: s.address || null,
            createdAt: s.createdAt ? new Date(s.createdAt) : new Date(),
          }));
          await tx.insert(students).values(valuesToInsert);
        }

        // Insert Activities
        if (Array.isArray(restoreActivities) && restoreActivities.length > 0) {
          const mappedActs = restoreActivities.map((a: any) => ({
            aid: a.aid || a.id,
            studentSid: a.studentSid || a.student_sid,
            date: a.date,
            status: a.status,
            subjectTuitioned: a.subjectTuitioned || a.subject_tuitioned || a.subject_topic || 'N/A',
            hwMarks: a.hwMarks !== undefined && a.hwMarks !== null ? Number(a.hwMarks) : (a.hw_marks !== undefined && a.hw_marks !== null ? Number(a.hw_marks) : (a.homework_completed_percent !== undefined && a.homework_completed_percent !== null ? Number(a.homework_completed_percent) : null)),
            cwMarks: a.cwMarks !== undefined && a.cwMarks !== null ? Number(a.cwMarks) : (a.cw_marks !== undefined && a.cw_marks !== null ? Number(a.cw_marks) : (a.marks !== undefined && a.marks !== null ? Number(a.marks) : null)),
            comment: a.comment || null,
            createdAt: a.createdAt ? new Date(a.createdAt) : new Date(),
          }));
          await tx.insert(studentActivities).values(mappedActs);
        }

        // Insert Exams
        if (Array.isArray(restoreExams) && restoreExams.length > 0) {
          const mappedExams = restoreExams.map((e: any) => ({
            eid: e.eid || e.id,
            studentSid: e.studentSid || e.student_sid,
            date: e.date,
            subjectAndTopic: e.subjectAndTopic || e.subject_and_topic || 'N/A',
            status: e.status,
            totalMarks: e.totalMarks !== undefined && e.totalMarks !== null ? Number(e.totalMarks) : (e.total_marks !== undefined && e.total_marks !== null ? Number(e.total_marks) : 100),
            obtainedMarks: e.obtainedMarks !== undefined && e.obtainedMarks !== null ? Number(e.obtainedMarks) : (e.obtained_marks !== undefined && e.obtained_marks !== null ? Number(e.obtained_marks) : null),
            remarks: e.remarks || null,
            comment: e.comment || null,
            createdAt: e.createdAt ? new Date(e.createdAt) : new Date(),
          }));
          await tx.insert(exams).values(mappedExams);
        }

        // Insert Payments
        if (Array.isArray(restorePayments) && restorePayments.length > 0) {
          const mappedPayments = restorePayments.map((p: any) => ({
            pid: p.pid || p.id,
            studentSid: p.studentSid || p.student_sid,
            date: p.date,
            amount: p.amount !== undefined && p.amount !== null ? Number(p.amount) : 0,
            paymentMonth: p.paymentMonth || p.payment_month || '',
            comment: p.comment || null,
            createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
          }));
          await tx.insert(payments).values(mappedPayments);
        }
      });

      res.json({ success: true, message: 'Cloud relational database restored from JSON backup file.' });
    } catch (error: any) {
      console.error('Restore failed:', error);
      res.status(500).json({ error: 'Failed to restore database from backup file: ' + error.message });
    }
  });

  // Students API
  app.get('/api/students', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (useInMemory) {
        return res.json(memoryStudents);
      }
      const list = await db.select().from(students);
      res.json(list);
    } catch (error: any) {
      console.error('Error getting students:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/students', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { sid, name, college, hscBatch, subject, group, mobile, guardiansPhone, address } = req.body;
      if (!sid || !name) {
        return res.status(400).json({ error: 'Student SID and Name are required' });
      }
      
      if (useInMemory) {
        const existing = memoryStudents.find(s => s.sid === sid);
        if (existing) {
          return res.status(400).json({ error: `Student profile with SID ${sid} already exists.` });
        }
        const newStudent = {
          sid,
          name,
          college: college || null,
          hscBatch: hscBatch || null,
          subject: subject || null,
          group: group || null,
          mobile: mobile || null,
          guardiansPhone: guardiansPhone || null,
          address: address || null,
          createdAt: new Date().toISOString(),
        };
        memoryStudents.push(newStudent);
        saveStudentsToDisk();
        return res.json(newStudent);
      }

      const result = await db.insert(students)
        .values({
          sid,
          name,
          college: college || null,
          hscBatch: hscBatch || null,
          subject: subject || null,
          group: group || null,
          mobile: mobile || null,
          guardiansPhone: guardiansPhone || null,
          address: address || null,
        })
        .returning();
      res.json(result[0]);
    } catch (error: any) {
      console.error('Error creating student:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/students/:sid', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { sid } = req.params;
      
      if (useInMemory) {
        memoryActivities = memoryActivities.filter(a => a.studentSid !== sid);
        memoryExams = memoryExams.filter(e => e.studentSid !== sid);
        memoryPayments = memoryPayments.filter(p => p.studentSid !== sid);
        memoryStudents = memoryStudents.filter(s => s.sid !== sid);
        saveStudentsToDisk();
        saveActivitiesToDisk();
        saveExamsToDisk();
        savePaymentsToDisk();
        return res.json({ success: true });
      }

      // Delete activities (cascade on delete should handle it, but manual ensure is safe too)
      await db.delete(studentActivities).where(eq(studentActivities.studentSid, sid));
      // Delete exams
      await db.delete(exams).where(eq(exams.studentSid, sid));
      // Delete student
      await db.delete(students).where(eq(students.sid, sid));
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting student:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Activities API
  app.get('/api/activities', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (useInMemory) {
        const sorted = [...memoryActivities].sort((a, b) => b.date.localeCompare(a.date));
        return res.json(sorted);
      }

      const list = await db.select({
        aid: studentActivities.aid,
        studentSid: studentActivities.studentSid,
        date: studentActivities.date,
        status: studentActivities.status,
        subjectTuitioned: studentActivities.subjectTuitioned,
        hwMarks: studentActivities.hwMarks,
        cwMarks: studentActivities.cwMarks,
        comment: studentActivities.comment,
        createdAt: studentActivities.createdAt,
      })
      .from(studentActivities)
      .orderBy(desc(studentActivities.date));

      res.json(list);
    } catch (error: any) {
      console.error('Error getting activities:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/activities', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { aid, studentSid, date, status, subjectTuitioned, hwMarks, cwMarks, comment } = req.body;
      
      if (!studentSid || !date || !status) {
        return res.status(400).json({ error: 'studentSid, date, and status are required' });
      }

      // Generate AID as a fixed-length chronological random ID if not provided
      const generatedAid = aid || generateActivityId();
      const isAbsent = status === 'Absent';
      const parseActivityMark = (value: unknown) => {
        if (value === undefined || value === null || value === '') {
          return null;
        }

        const numericValue = Number(value);
        return Number.isFinite(numericValue) ? numericValue : null;
      };

      if (useInMemory) {
        const newActivity = {
          aid: generatedAid,
          studentSid,
          date,
          status,
          subjectTuitioned: isAbsent ? 'N/A' : (subjectTuitioned || null),
          hwMarks: isAbsent ? 0 : parseActivityMark(hwMarks),
          cwMarks: isAbsent ? 0 : parseActivityMark(cwMarks),
          comment: comment || null,
          createdAt: new Date().toISOString()
        };
        memoryActivities.push(newActivity);
        saveActivitiesToDisk();
        return res.json(newActivity);
      }

      const result = await db.insert(studentActivities)
        .values({
          aid: generatedAid,
          studentSid,
          date,
          status,
          subjectTuitioned: isAbsent ? 'N/A' : (subjectTuitioned || null),
          hwMarks: isAbsent ? 0 : parseActivityMark(hwMarks),
          cwMarks: isAbsent ? 0 : parseActivityMark(cwMarks),
          comment: comment || null,
        })
        .returning();

      res.json(result[0]);
    } catch (error: any) {
      console.error('Error creating activity:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/activities/:aid', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { aid } = req.params;
      const { date, status, subjectTuitioned, hwMarks, cwMarks, comment } = req.body;

      if (!date || !status) {
        return res.status(400).json({ error: 'date and status are required' });
      }

      const isAbsent = status === 'Absent';
      const parseActivityMark = (value: unknown) => {
        if (value === undefined || value === null || value === '') {
          return null;
        }

        const numericValue = Number(value);
        return Number.isFinite(numericValue) ? numericValue : null;
      };

      if (useInMemory) {
        const index = memoryActivities.findIndex(a => a.aid === aid);
        if (index === -1) {
          return res.status(404).json({ error: 'Activity not found' });
        }
        memoryActivities[index] = {
          ...memoryActivities[index],
          date,
          status,
          subjectTuitioned: isAbsent ? 'N/A' : (subjectTuitioned || null),
          hwMarks: isAbsent ? 0 : parseActivityMark(hwMarks),
          cwMarks: isAbsent ? 0 : parseActivityMark(cwMarks),
          comment: comment || null,
        };
        saveActivitiesToDisk();
        return res.json(memoryActivities[index]);
      }

      const result = await db.update(studentActivities)
        .set({
          date,
          status,
          subjectTuitioned: isAbsent ? 'N/A' : (subjectTuitioned || null),
          hwMarks: isAbsent ? 0 : parseActivityMark(hwMarks),
          cwMarks: isAbsent ? 0 : parseActivityMark(cwMarks),
          comment: comment || null,
        })
        .where(eq(studentActivities.aid, aid))
        .returning();

      if (result.length === 0) {
        return res.status(404).json({ error: 'Activity not found' });
      }

      res.json(result[0]);
    } catch (error: any) {
      console.error('Error updating activity:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/activities/:aid', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { aid } = req.params;
      
      if (useInMemory) {
        memoryActivities = memoryActivities.filter(a => a.aid !== aid);
        saveActivitiesToDisk();
        return res.json({ success: true });
      }

      await db.delete(studentActivities).where(eq(studentActivities.aid, aid));
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting activity:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Exams API
  app.get('/api/exams', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (useInMemory) {
        const sorted = [...memoryExams].sort((a, b) => b.date.localeCompare(a.date));
        return res.json(sorted);
      }

      const list = await db.select({
        eid: exams.eid,
        studentSid: exams.studentSid,
        date: exams.date,
        subjectAndTopic: exams.subjectAndTopic,
        status: exams.status,
        totalMarks: exams.totalMarks,
        obtainedMarks: exams.obtainedMarks,
        remarks: exams.remarks,
        comment: exams.comment,
        createdAt: exams.createdAt,
      })
      .from(exams)
      .orderBy(desc(exams.date));

      res.json(list);
    } catch (error: any) {
      console.error('Error getting exams:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/exams', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { eid, studentSid, date, subjectAndTopic, status, totalMarks, obtainedMarks, remarks, comment } = req.body;
      
      if (!studentSid || !date || !subjectAndTopic || !status || totalMarks === undefined) {
        return res.status(400).json({ error: 'studentSid, date, subjectAndTopic, status, and totalMarks are required' });
      }

      const generatedEid = eid || generateExamId();
      const isAbsent = status === 'Absent';

      if (useInMemory) {
        const newExam = {
          eid: generatedEid,
          studentSid,
          date,
          subjectAndTopic,
          status,
          totalMarks: parseInt(totalMarks),
          obtainedMarks: isAbsent ? 0 : (obtainedMarks !== undefined && obtainedMarks !== null && obtainedMarks !== '' ? parseInt(obtainedMarks) : null),
          remarks: remarks || null,
          comment: comment || null,
          createdAt: new Date().toISOString()
        };
        memoryExams.push(newExam);
        saveExamsToDisk();
        return res.json(newExam);
      }

      const result = await db.insert(exams)
        .values({
          eid: generatedEid,
          studentSid,
          date,
          subjectAndTopic,
          status,
          totalMarks: parseInt(totalMarks),
          obtainedMarks: isAbsent ? 0 : (obtainedMarks !== undefined && obtainedMarks !== null && obtainedMarks !== '' ? parseInt(obtainedMarks) : null),
          remarks: remarks || null,
          comment: comment || null,
        })
        .returning();

      res.json(result[0]);
    } catch (error: any) {
      console.error('Error creating exam:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/exams/:eid', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { eid } = req.params;
      const { date, subjectAndTopic, status, totalMarks, obtainedMarks, remarks, comment } = req.body;

      if (!date || !subjectAndTopic || !status || totalMarks === undefined) {
        return res.status(400).json({ error: 'date, subjectAndTopic, status, and totalMarks are required' });
      }

      const isAbsent = status === 'Absent';

      if (useInMemory) {
        const index = memoryExams.findIndex(e => e.eid === eid);
        if (index === -1) {
          return res.status(404).json({ error: 'Exam not found' });
        }
        memoryExams[index] = {
          ...memoryExams[index],
          date,
          subjectAndTopic,
          status,
          totalMarks: parseInt(totalMarks),
          obtainedMarks: isAbsent ? 0 : (obtainedMarks !== undefined && obtainedMarks !== null && obtainedMarks !== '' ? parseInt(obtainedMarks) : null),
          remarks: remarks || null,
          comment: comment || null,
        };
        saveExamsToDisk();
        return res.json(memoryExams[index]);
      }

      const result = await db.update(exams)
        .set({
          date,
          subjectAndTopic,
          status,
          totalMarks: parseInt(totalMarks),
          obtainedMarks: isAbsent ? 0 : (obtainedMarks !== undefined && obtainedMarks !== null && obtainedMarks !== '' ? parseInt(obtainedMarks) : null),
          remarks: remarks || null,
          comment: comment || null,
        })
        .where(eq(exams.eid, eid))
        .returning();

      if (result.length === 0) {
        return res.status(404).json({ error: 'Exam not found' });
      }

      res.json(result[0]);
    } catch (error: any) {
      console.error('Error updating exam:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/exams/:eid', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { eid } = req.params;
      
      if (useInMemory) {
        memoryExams = memoryExams.filter(e => e.eid !== eid);
        saveExamsToDisk();
        return res.json({ success: true });
      }

      await db.delete(exams).where(eq(exams.eid, eid));
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting exam:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Payments API
  app.get('/api/payments', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (useInMemory) {
        const sorted = [...memoryPayments].sort((a, b) => b.date.localeCompare(a.date));
        return res.json(sorted);
      }

      const list = await db.select({
        pid: payments.pid,
        studentSid: payments.studentSid,
        date: payments.date,
        amount: payments.amount,
        paymentMonth: payments.paymentMonth,
        comment: payments.comment,
        createdAt: payments.createdAt,
      })
      .from(payments)
      .orderBy(desc(payments.date));

      res.json(list);
    } catch (error: any) {
      console.error('Error getting payments:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/payments', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { pid, studentSid, date, amount, paymentMonth, comment } = req.body;
      
      if (!studentSid || !date || amount === undefined || !paymentMonth) {
        return res.status(400).json({ error: 'studentSid, date, amount, and paymentMonth are required' });
      }

      const generatedPid = pid || generatePaymentId();

      if (useInMemory) {
        const newPayment = {
          pid: generatedPid,
          studentSid,
          date,
          amount: parseInt(amount),
          paymentMonth,
          comment: comment || null,
          createdAt: new Date().toISOString()
        };
        memoryPayments.push(newPayment);
        savePaymentsToDisk();
        return res.json(newPayment);
      }

      const result = await db.insert(payments)
        .values({
          pid: generatedPid,
          studentSid,
          date,
          amount: parseInt(amount),
          paymentMonth,
          comment: comment || null,
        })
        .returning();

      res.json(result[0]);
    } catch (error: any) {
      console.error('Error creating payment:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/payments/:pid', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { pid } = req.params;
      const { date, amount, paymentMonth, comment } = req.body;

      if (!date || amount === undefined || !paymentMonth) {
        return res.status(400).json({ error: 'date, amount, and paymentMonth are required' });
      }

      if (useInMemory) {
        const index = memoryPayments.findIndex(p => p.pid === pid);
        if (index === -1) {
          return res.status(404).json({ error: 'Payment not found' });
        }
        memoryPayments[index] = {
          ...memoryPayments[index],
          date,
          amount: parseInt(amount),
          paymentMonth,
          comment: comment || null,
        };
        savePaymentsToDisk();
        return res.json(memoryPayments[index]);
      }

      const result = await db.update(payments)
        .set({
          date,
          amount: parseInt(amount),
          paymentMonth,
          comment: comment || null,
        })
        .where(eq(payments.pid, pid))
        .returning();

      if (result.length === 0) {
        return res.status(404).json({ error: 'Payment not found' });
      }

      res.json(result[0]);
    } catch (error: any) {
      console.error('Error updating payment:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/payments/:pid', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { pid } = req.params;
      
      if (useInMemory) {
        memoryPayments = memoryPayments.filter(p => p.pid !== pid);
        savePaymentsToDisk();
        return res.json({ success: true });
      }

      await db.delete(payments).where(eq(payments.pid, pid));
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting payment:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // SQL query runner (DML allowed, DDL/DCL blocked)
  app.post('/api/query', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { query } = req.body;
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: 'Query string is required' });
      }

      // Safety check: Block DDL/DCL statements case-insensitively
      const ddlKeywords = ['create', 'drop', 'alter', 'truncate', 'rename', 'comment', 'grant', 'revoke', 'vacuum', 'analyze'];
      const lowerQuery = query.toLowerCase().trim();
      
      const hasDdl = ddlKeywords.some(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        return regex.test(lowerQuery);
      });

      if (hasDdl) {
        return res.status(400).json({
          error: 'DDL / DCL commands are blocked for database integrity. Only DML statements (SELECT, INSERT, UPDATE, DELETE) are permitted.'
        });
      }

      if (useInMemory) {
        // Simple regex parser for UPDATE students statement
        const matchUpdate = query.match(/UPDATE\s+students\s+SET\s+([\s\S]+?)\s+WHERE\s+sid\s*=\s*'([^']+)'/i);
        if (matchUpdate) {
          const setPart = matchUpdate[1];
          const sidToUpdate = matchUpdate[2];
          
          const studentIndex = memoryStudents.findIndex(s => s.sid === sidToUpdate);
          if (studentIndex !== -1) {
            // Parse setPart using a regex that handles single-quoted string literals (with nested commas/quotes) and unquoted values/NULLs correctly
            const assignmentRegex = /\b(sid|name|college|hsc_batch|subject|student_group|mobile|guardians_phone|address)\s*=\s*(?:'((?:[^']|'')*)'|([^',\s]+))/gi;
            let match;
            while ((match = assignmentRegex.exec(setPart)) !== null) {
              const field = match[1].toLowerCase();
              let value: string | null = null;
              if (match[2] !== undefined) {
                value = match[2].replace(/''/g, "'");
              } else if (match[3] !== undefined) {
                const rawVal = match[3].trim();
                value = (rawVal.toUpperCase() === 'NULL') ? null : rawVal;
              }
              
              if (field === 'sid' && value !== null) memoryStudents[studentIndex].sid = value;
              else if (field === 'name' && value !== null) memoryStudents[studentIndex].name = value;
              else if (field === 'college') memoryStudents[studentIndex].college = value;
              else if (field === 'hsc_batch') memoryStudents[studentIndex].hscBatch = value;
              else if (field === 'subject') memoryStudents[studentIndex].subject = value;
              else if (field === 'student_group') memoryStudents[studentIndex].group = value;
              else if (field === 'mobile') memoryStudents[studentIndex].mobile = value;
              else if (field === 'guardians_phone') memoryStudents[studentIndex].guardiansPhone = value;
              else if (field === 'address') memoryStudents[studentIndex].address = value;
            }
            
            const newSid = memoryStudents[studentIndex].sid;
            if (newSid !== sidToUpdate) {
              memoryActivities.forEach(a => { if (a.studentSid === sidToUpdate) a.studentSid = newSid; });
              memoryExams.forEach(e => { if (e.studentSid === sidToUpdate) e.studentSid = newSid; });
              memoryPayments.forEach(p => { if (p.studentSid === sidToUpdate) p.studentSid = newSid; });
              saveActivitiesToDisk();
              saveExamsToDisk();
              savePaymentsToDisk();
            }
            saveStudentsToDisk();

            return res.json({
              command: 'UPDATE',
              rowCount: 1,
              rows: [memoryStudents[studentIndex]],
              fields: [{ name: 'sid' }]
            });
          } else {
            return res.status(404).json({ error: `Student with SID ${sidToUpdate} not found for update.` });
          }
        }

        // Simple regex parser for SELECT statements
        const matchSelect = query.match(/SELECT\s+([\s\S]+?)\s+FROM\s+(\w+)/i);
        if (matchSelect) {
          const tableName = matchSelect[2].toLowerCase();
          let selectedRows: any[] = [];
          let fields: any[] = [];
          
          if (tableName === 'students') {
            selectedRows = memoryStudents.map(s => ({
              sid: s.sid,
              name: s.name,
              college: s.college,
              hsc_batch: s.hscBatch,
              subject: s.subject,
              student_group: s.group,
              mobile: s.mobile,
              guardians_phone: s.guardiansPhone,
              address: s.address,
              created_at: s.createdAt
            }));
          } else if (tableName === 'student_activities' || tableName === 'activities') {
            selectedRows = memoryActivities.map(a => ({
              aid: a.aid,
              student_sid: a.studentSid,
              date: a.date,
              status: a.status,
              subject_tuitioned: a.subjectTuitioned,
              hw_marks: a.hwMarks,
              cw_marks: a.cwMarks,
              comment: a.comment,
              created_at: a.createdAt
            }));
          } else if (tableName === 'exams') {
            selectedRows = memoryExams.map(e => ({
              eid: e.eid,
              student_sid: e.studentSid,
              date: e.date,
              subject_and_topic: e.subjectAndTopic,
              status: e.status,
              total_marks: e.totalMarks,
              obtained_marks: e.obtainedMarks,
              remarks: e.remarks,
              comment: e.comment,
              created_at: e.createdAt
            }));
          } else if (tableName === 'payments') {
            selectedRows = memoryPayments.map(p => ({
              pid: p.pid,
              student_sid: p.studentSid,
              date: p.date,
              amount: p.amount,
              payment_month: p.paymentMonth,
              comment: p.comment,
              created_at: p.createdAt
            }));
          }

          const limitMatch = query.match(/LIMIT\s+(\d+)/i);
          if (limitMatch) {
            const limitNum = parseInt(limitMatch[1]);
            selectedRows = selectedRows.slice(0, limitNum);
          }

          if (selectedRows.length > 0) {
            fields = Object.keys(selectedRows[0]).map(key => ({ name: key }));
          }

          return res.json({
            command: 'SELECT',
            rowCount: selectedRows.length,
            rows: selectedRows,
            fields: fields
          });
        }

        return res.status(400).json({ error: 'Simple SQL query playground parser supports SELECT or UPDATE on students, activities, exams, or payments in In-Memory mode.' });
      }

      // Execute query directly on database connection pool
      const result = await pool.query(query);
      
      res.json({
        command: result.command,
        rowCount: result.rowCount,
        rows: result.rows,
        fields: result.fields ? result.fields.map(f => ({ name: f.name })) : []
      });
    } catch (error: any) {
      console.error('SQL DML Execution error:', error);
      res.status(500).json({ error: error.message || 'Database execution error' });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
