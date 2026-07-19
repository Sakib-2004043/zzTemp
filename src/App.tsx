import React, { useState, useEffect } from 'react';
import { Student, Activity, Exam, Payment } from './types.ts';
import StatsDashboard from './components/StatsDashboard.tsx';
import StudentForm from './components/StudentForm.tsx';
import StudentList from './components/StudentList.tsx';
import StudentDetail from './components/StudentDetail.tsx';
import GlobalTrackingList from './components/GlobalTrackingList.tsx';
import GlobalExamList from './components/GlobalExamList.tsx';
import GlobalPaymentList from './components/GlobalPaymentList.tsx';
import BackupRestore from './components/BackupRestore.tsx';
import { 
  BookOpen, UserPlus, GraduationCap, RefreshCw, BarChart2,
  Database, Play, Terminal, CheckCircle2, AlertTriangle, ShieldCheck,
  Code, RefreshCcw, FileSpreadsheet, Clock, Trophy, Banknote, ClipboardList,
  Download, Upload, Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Business logic states
  const [students, setStudents] = useState<Student[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedStudentSid, setSelectedStudentSid] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  
  // Navigation / Tab states
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'students' | 'tracking' | 'exams' | 'payments' | 'playground' | 'backup'>('dashboard');

  // SQL Query Playground states
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT * FROM students LIMIT 5;');
  const [sqlLoading, setSqlLoading] = useState(false);
  const [sqlResult, setSqlResult] = useState<{
    command: string;
    rowCount: number | null;
    rows: any[];
    fields: { name: string }[];
    error?: string;
  } | null>(null);

  // Backup all data to a JSON download
  const handleBackupData = async () => {
    try {
      const res = await fetch('/api/backup');
      if (!res.ok) throw new Error('Failed to download backend backup snapshot');
      const data = await res.json();
      
      const fileName = `tutorhq-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(data, null, 2)
      )}`;
      
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', fileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to download JSON data backup.');
    }
  };

  // Restore database via JSON backup file
  const handleRestoreData = async (jsonData: any) => {
    try {
      const res = await fetch('/api/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(jsonData)
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to restore database backup');
      
      // Refresh current App state fully!
      await fetchData();
      return { success: true, message: resJson.message };
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Restoration failed. Please make sure the JSON format matches.');
      return { success: false, message: err.message || 'Restoration failed.' };
    }
  };

  // Auto fetch business data on mount
  useEffect(() => {
    fetchData();
  }, []);

  // Fetch student and activity lists from full-stack API
  const fetchData = async () => {
    setLoadingData(true);
    setErrorBanner(null);
    try {
      // Fetch students
      const resStudents = await fetch('/api/students');
      if (!resStudents.ok) throw new Error('Failed to load students ledger');
      const studentsData = await resStudents.json();
      setStudents(studentsData);

      // Fetch activities
      const resActivities = await fetch('/api/activities');
      if (!resActivities.ok) throw new Error('Failed to load activity log');
      const activitiesData = await resActivities.json();
      setActivities(activitiesData);

      // Fetch exams
      const resExams = await fetch('/api/exams');
      if (!resExams.ok) throw new Error('Failed to load exam ledger');
      const examsData = await resExams.json();
      setExams(examsData);

      // Fetch payments
      const resPayments = await fetch('/api/payments');
      if (!resPayments.ok) throw new Error('Failed to load payments ledger');
      const paymentsData = await resPayments.json();
      setPayments(paymentsData);
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Connection lost to the central ledger.');
    } finally {
      setLoadingData(false);
    }
  };

  // Handle manual data refresh
  const handleRefreshData = () => {
    fetchData();
  };

  // Save student (Insert or Update)
  const handleSaveStudent = async (formData: Student, originalSid?: string) => {
    setErrorBanner(null);
    try {
      const isEdit = !!originalSid;
      if (isEdit) {
        // Execute edit update query
        const editQuery = `
          UPDATE students 
          SET sid = '${formData.sid.replace(/'/g, "''")}',
              name = '${formData.name.replace(/'/g, "''")}', 
              college = '${(formData.college || '').replace(/'/g, "''")}', 
              hsc_batch = '${(formData.hscBatch || '').replace(/'/g, "''")}', 
              subject = '${(formData.subject || '').replace(/'/g, "''")}', 
              student_group = '${(formData.group || '').replace(/'/g, "''")}', 
              mobile = '${(formData.mobile || '').replace(/'/g, "''")}', 
              guardians_phone = '${(formData.guardiansPhone || '').replace(/'/g, "''")}',
              address = '${(formData.address || '').replace(/'/g, "''")}'
          WHERE sid = '${originalSid.replace(/'/g, "''")}';
        `;
        const res = await fetch('/api/query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ query: editQuery })
        });
        const resJson = await res.json();
        if (!res.ok) throw new Error(resJson.error || 'Failed to update student profile');
        setSelectedStudentSid(formData.sid);
      } else {
        // Creating new student via standard endpoint
        const res = await fetch('/api/students', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            sid: formData.sid,
            name: formData.name,
            college: formData.college,
            hscBatch: formData.hscBatch,
            subject: formData.subject,
            group: formData.group,
            mobile: formData.mobile,
            guardiansPhone: formData.guardiansPhone,
            address: formData.address,
          })
        });
        const resJson = await res.json();
        if (!res.ok) throw new Error(resJson.error || 'Failed to create student profile');
        setSelectedStudentSid(formData.sid);
      }
      // Refresh
      await fetchData();
      setIsAddingStudent(false);
      setEditingStudent(null);
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to save student profile.');
    }
  };

  // Delete student and clear their activities
  const handleDeleteStudent = async (sid: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/students/${sid}`, {
        method: 'DELETE'
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to delete student');
      
      setSelectedStudentSid(null);
      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to delete student profile.');
    }
  };

  // Log new Activity
  const handleAddActivity = async (actData: Activity) => {
    setErrorBanner(null);
    try {
      const res = await fetch('/api/activities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          aid: actData.aid,
          studentSid: actData.studentSid,
          date: actData.date,
          status: actData.status,
          subjectTuitioned: actData.subjectTuitioned,
          hwMarks: actData.hwMarks,
          cwMarks: actData.cwMarks,
          comment: actData.comment,
        })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to log daily activity');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to save activity record.');
    }
  };

  // Delete single activity
  const handleDeleteActivity = async (aid: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/activities/${aid}`, {
        method: 'DELETE'
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to delete activity log');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to delete activity log.');
    }
  };

  // Update existing activity
  const handleUpdateActivity = async (actData: Activity) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/activities/${actData.aid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          date: actData.date,
          status: actData.status,
          subjectTuitioned: actData.subjectTuitioned,
          hwMarks: actData.hwMarks,
          cwMarks: actData.cwMarks,
          comment: actData.comment,
        })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to update activity record');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to update activity record.');
    }
  };

  // Log new Exam
  const handleAddExam = async (examData: Exam) => {
    setErrorBanner(null);
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          eid: examData.eid,
          studentSid: examData.studentSid,
          date: examData.date,
          subjectAndTopic: examData.subjectAndTopic,
          status: examData.status,
          totalMarks: examData.totalMarks,
          obtainedMarks: examData.obtainedMarks,
          remarks: examData.remarks,
          comment: examData.comment,
        })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to log exam record');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to save exam record.');
    }
  };

  // Delete single exam
  const handleDeleteExam = async (eid: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/exams/${eid}`, {
        method: 'DELETE'
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to delete exam record');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to delete exam record.');
    }
  };

  // Update existing exam
  const handleUpdateExam = async (examData: Exam) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/exams/${examData.eid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          date: examData.date,
          subjectAndTopic: examData.subjectAndTopic,
          status: examData.status,
          totalMarks: examData.totalMarks,
          obtainedMarks: examData.obtainedMarks,
          remarks: examData.remarks,
          comment: examData.comment,
        })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to update exam record');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to update exam record.');
    }
  };

  // Log new Payment
  const handleAddPayment = async (payData: Payment) => {
    setErrorBanner(null);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pid: payData.pid,
          studentSid: payData.studentSid,
          date: payData.date,
          amount: payData.amount,
          paymentMonth: payData.paymentMonth,
          comment: payData.comment,
        })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to log payment');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to save payment record.');
    }
  };

  // Delete single payment
  const handleDeletePayment = async (pid: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/payments/${pid}`, {
        method: 'DELETE'
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to delete payment record');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to delete payment record.');
    }
  };

  // Update existing payment
  const handleUpdatePayment = async (payData: Payment) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/payments/${payData.pid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          date: payData.date,
          amount: payData.amount,
          paymentMonth: payData.paymentMonth,
          comment: payData.comment,
        })
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || 'Failed to update payment record');

      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || 'Failed to update payment record.');
    }
  };

  // Execute SQL DML query in the SQL Playground
  const handleExecuteQuery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sqlQuery.trim()) return;
    
    setSqlLoading(true);
    setSqlResult(null);
    
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query: sqlQuery })
      });
      
      const resJson = await res.json();
      if (!res.ok) {
        setSqlResult({
          command: '',
          rowCount: null,
          rows: [],
          fields: [],
          error: resJson.error || 'Database connection or query syntax error'
        });
      } else {
        setSqlResult({
          command: resJson.command || 'SELECT',
          rowCount: resJson.rowCount,
          rows: resJson.rows || [],
          fields: resJson.fields || []
        });
        
        // If query was an INSERT, UPDATE, or DELETE, automatically refresh lists 
        // to keep the frontend completely in sync!
        if (['INSERT', 'UPDATE', 'DELETE'].includes(resJson.command)) {
          fetchData();
        }
      }
    } catch (err: any) {
      setSqlResult({
        command: '',
        rowCount: null,
        rows: [],
        fields: [],
        error: err.message || 'Network error executing SQL statement.'
      });
    } finally {
      setSqlLoading(false);
    }
  };

  // Find currently selected student
  const currentStudent = students.find(s => s.sid === selectedStudentSid);

  // Quick Preset Queries list matching the exact table columns
  const sqlPresets = [
    { label: "List Students", sql: "SELECT sid, name, college, hsc_batch, subject, student_group, mobile FROM students ORDER BY sid;" },
    { label: "List Activities", sql: "SELECT id, student_sid, date, subject_topic, homework_completed_percent, marks FROM student_activities ORDER BY date DESC;" },
    { label: "Average HW Done per Batch", sql: "SELECT s.hsc_batch, COUNT(*), ROUND(AVG(a.homework_completed_percent), 2) as avg_homework_percent FROM students s INNER JOIN student_activities a ON s.sid = a.student_sid GROUP BY s.hsc_batch;" },
    { label: "Full Lesson Records", sql: "SELECT s.name, a.date, a.subject_topic, a.homework_completed_percent, a.marks FROM students s INNER JOIN student_activities a ON s.sid = a.student_sid ORDER BY a.date DESC;" }
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans text-slate-800" id="main-applet-root">
      {/* Top Professional Header Bar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100/80 sticky top-0 z-30 shrink-0 shadow-xs" id="tutor-tracker-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-650 to-indigo-500 text-white rounded-2xl shadow-[0_4px_12px_rgba(99,102,241,0.25)]">
              <GraduationCap className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-display font-black text-slate-900 tracking-tight">TutorHQ</h1>
                <span className="text-[9px] bg-indigo-50/80 border border-indigo-100 text-indigo-700 font-extrabold px-2 py-0.5 rounded-lg flex items-center gap-1">
                  <Database className="w-3 h-3 text-indigo-500" /> Bound
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide">Academic Student Ledger & Terminal</p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="bg-slate-100/80 p-1 rounded-2xl flex items-center gap-0.5 flex-wrap border border-slate-200/30">
              {[
                { id: 'dashboard', label: 'Overview', icon: <BarChart2 className="w-3.5 h-3.5" />, action: () => { setSelectedStudentSid(null); setIsAddingStudent(false); setEditingStudent(null); setActiveTab('dashboard'); } },
                { id: 'students', label: 'Student Profiles', icon: <BookOpen className="w-3.5 h-3.5" />, action: () => { setActiveTab('students'); if (students.length > 0 && !selectedStudentSid) { setSelectedStudentSid(students[0].sid); } } },
                { id: 'tracking', label: 'Daily Tracking', icon: <Clock className="w-3.5 h-3.5" />, action: () => { setSelectedStudentSid(null); setIsAddingStudent(false); setEditingStudent(null); setActiveTab('tracking'); } },
                { id: 'exams', label: 'Exams Ledger', icon: <Trophy className="w-3.5 h-3.5" />, action: () => { setSelectedStudentSid(null); setIsAddingStudent(false); setEditingStudent(null); setActiveTab('exams'); } },
                { id: 'payments', label: 'Payments Ledger', icon: <Banknote className="w-3.5 h-3.5" />, action: () => { setSelectedStudentSid(null); setIsAddingStudent(false); setEditingStudent(null); setActiveTab('payments'); } },
                { id: 'playground', label: 'SQL Playground', icon: <Code className="w-3.5 h-3.5" />, action: () => { setSelectedStudentSid(null); setIsAddingStudent(false); setEditingStudent(null); setActiveTab('playground'); } },
                { id: 'backup', label: 'Backup Center', icon: <Layers className="w-3.5 h-3.5" />, action: () => { setSelectedStudentSid(null); setIsAddingStudent(false); setEditingStudent(null); setActiveTab('backup'); } }
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={tab.action}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all relative ${
                      isActive ? 'text-indigo-650' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeTabBackground"
                        className="absolute inset-0 bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.03)] border border-indigo-100/40"
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5 font-sans font-semibold">
                      {tab.icon}
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Refresh database state */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleRefreshData}
              disabled={loadingData}
              className="p-2.5 text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200/30 transition-all disabled:opacity-50 cursor-pointer"
              title="Refresh ledger with database"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Connection Loss Error Banner */}
      {errorBanner && (
        <div className="bg-rose-50 border-b border-rose-100 py-3 px-4 text-center text-xs font-medium text-rose-700 flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{errorBanner}</span>
          <button onClick={handleRefreshData} className="underline hover:text-rose-900 font-bold ml-1 flex items-center gap-1">
            <RefreshCcw className="w-3 h-3" /> Retry Sync
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col min-h-0 relative z-10">
        
        {/* TAB 1: Student Profiles & Individual Records */}
        {activeTab === 'students' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Side Menu/List (col-span-4 on desktop) */}
            <div className={`lg:col-span-4 h-full ${selectedStudentSid || isAddingStudent || editingStudent ? 'hidden lg:block' : 'block'}`}>
              <StudentList
                students={students}
                selectedStudentId={selectedStudentSid}
                onSelectStudent={(sid) => {
                  setSelectedStudentSid(sid);
                  setIsAddingStudent(false);
                  setEditingStudent(null);
                  setActiveTab('students');
                }}
                onAddStudentClick={() => {
                  setIsAddingStudent(true);
                  setSelectedStudentSid(null);
                  setEditingStudent(null);
                }}
              />
            </div>

            {/* Core Content Viewer (col-span-8 on desktop) */}
            <div className={`lg:col-span-8 space-y-6 ${!selectedStudentSid && !isAddingStudent && !editingStudent ? 'lg:col-span-12' : ''}`}>
              
              <AnimatePresence mode="wait">
                {/* Case 1: Student Form (Adding or Editing) */}
                {(isAddingStudent || editingStudent) && (
                  <motion.div
                    key="student-form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <StudentForm
                      student={editingStudent || undefined}
                      onSave={handleSaveStudent}
                      onCancel={() => {
                        setIsAddingStudent(false);
                        setEditingStudent(null);
                        if (students.length > 0) {
                          setSelectedStudentSid(students[0].sid);
                        }
                      }}
                      existingSids={students.map(s => s.sid)}
                    />
                  </motion.div>
                )}

                {/* Case 2: Selected Student Detail Records */}
                {!isAddingStudent && !editingStudent && selectedStudentSid && currentStudent && (
                  <motion.div
                    key={`student-detail-${selectedStudentSid}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <StudentDetail
                      student={currentStudent}
                      activities={activities}
                      exams={exams}
                      payments={payments}
                      onEditStudent={(student) => setEditingStudent(student)}
                      onDeleteStudent={handleDeleteStudent}
                      onAddActivity={handleAddActivity}
                      onDeleteActivity={handleDeleteActivity}
                      onUpdateActivity={handleUpdateActivity}
                      onAddExam={handleAddExam}
                      onDeleteExam={handleDeleteExam}
                      onUpdateExam={handleUpdateExam}
                      onAddPayment={handleAddPayment}
                      onDeletePayment={handleDeletePayment}
                      onUpdatePayment={handleUpdatePayment}
                      onBackToList={() => setSelectedStudentSid(null)}
                    />
                  </motion.div>
                )}

                {/* Case 3: Empty State Prompt */}
                {!isAddingStudent && !editingStudent && !selectedStudentSid && (
                  <motion.div
                    key="select-student-prompt"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-2xl p-10 border border-slate-100 shadow-xs text-center space-y-4"
                  >
                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full w-14 h-14 flex items-center justify-center mx-auto">
                      <BookOpen className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-display font-bold text-slate-800">Student Profiles & Ledger</h3>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">Select a student from the directory on the left to view, edit, or log their lessons, test marks, and payments.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>
        )}

        {/* TAB 2: Main Business Dashboard Overview */}
        {activeTab === 'dashboard' && (
          <motion.div
            key="analytics-dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Dashboard welcome banner */}
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-xl font-display font-bold text-slate-800">Tutor HQ Dashboard Overview</h2>
                <p className="text-xs text-slate-500 font-medium font-sans">Keep track of students, daily lessons, homework completion, and exam grades in one place.</p>
              </div>

              <button
                onClick={() => {
                  setIsAddingStudent(true);
                  setSelectedStudentSid(null);
                  setEditingStudent(null);
                  setActiveTab('students');
                }}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer hover:shadow-md"
              >
                <UserPlus className="w-4 h-4" />
                Add New Student
              </button>
            </div>

            {/* General Stats Dashboard */}
            <StatsDashboard
              students={students}
              activities={activities}
              exams={exams}
              payments={payments}
              onSelectStudent={(sid) => {
                setSelectedStudentSid(sid);
                setActiveTab('students');
              }}
            />
          </motion.div>
        )}

        {/* TAB 3: Global Daily Tracking Wise All Students */}
        {activeTab === 'tracking' && (
          <motion.div
            key="global-tracking-list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <GlobalTrackingList
              activities={activities}
              students={students}
              onSelectStudent={(sid) => {
                setSelectedStudentSid(sid);
                setActiveTab('students');
              }}
            />
          </motion.div>
        )}

        {/* TAB 4: Global Exams Wise All Students */}
        {activeTab === 'exams' && (
          <motion.div
            key="global-exams-list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <GlobalExamList
              exams={exams}
              students={students}
              onSelectStudent={(sid) => {
                setSelectedStudentSid(sid);
                setActiveTab('students');
              }}
            />
          </motion.div>
        )}

        {/* TAB 5: Global Payments Wise All Students */}
        {activeTab === 'payments' && (
          <motion.div
            key="global-payments-list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <GlobalPaymentList
              payments={payments}
              students={students}
              onSelectStudent={(sid) => {
                setSelectedStudentSid(sid);
                setActiveTab('students');
              }}
            />
          </motion.div>
        )}

        {/* TAB 3: SQL DML Query Playground */}
        {activeTab === 'playground' && (
          <div className="space-y-6 max-w-5xl mx-auto w-full animate-fadeIn" id="sql-playground-view">
            
            {/* Header / Instructions Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-display font-bold text-slate-900">PostgreSQL DML Console</h2>
                  <p className="text-xs text-slate-500 font-medium">Direct connection pool terminal for raw SQL queries.</p>
                </div>
              </div>
              
              <div className="bg-amber-50/50 border border-amber-100/80 p-4 rounded-xl flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed font-medium">
                  <strong className="text-amber-950 block mb-0.5">DML Playground Permissions & Safety:</strong>
                  You can execute all Data Manipulation queries (<code className="bg-amber-100 text-amber-950 px-1 rounded">SELECT</code>, <code className="bg-amber-100 text-amber-950 px-1 rounded">INSERT</code>, <code className="bg-amber-100 text-amber-950 px-1 rounded">UPDATE</code>, <code className="bg-amber-100 text-amber-950 px-1 rounded">DELETE</code>). 
                  To protect schema integrity, DDL statements like (<code className="bg-rose-100 text-rose-900 px-1 rounded font-bold">CREATE</code>, <code className="bg-rose-100 text-rose-900 px-1 rounded font-bold">DROP</code>, <code className="bg-rose-100 text-rose-900 px-1 rounded font-bold">ALTER</code>) are strictly blocked for security.
                </div>
              </div>
            </div>

            {/* Quick Presets row */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Helper Query Presets</h4>
              <div className="flex items-center gap-2 flex-wrap">
                {sqlPresets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSqlQuery(preset.sql);
                      setSqlResult(null);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-all shadow-3xs cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input SQL Area */}
            <form onSubmit={handleExecuteQuery} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-indigo-500" /> Write your SQL query below
                </span>
                <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md uppercase font-mono">
                  Schema: public
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:ring-4 focus-within:ring-indigo-100 transition-all">
                <textarea
                  value={sqlQuery}
                  onChange={(e) => setSqlQuery(e.target.value)}
                  placeholder="SELECT * FROM students;"
                  rows={6}
                  className="w-full p-4 bg-slate-900 text-slate-100 font-mono text-xs focus:outline-hidden leading-relaxed resize-y"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSqlQuery('')}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs font-semibold rounded-xl transition-all"
                >
                  Clear Terminal
                </button>

                <button
                  type="submit"
                  disabled={sqlLoading || !sqlQuery.trim()}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-xs cursor-pointer hover:shadow-md"
                >
                  <Play className={`w-3.5 h-3.5 ${sqlLoading ? 'animate-pulse' : ''}`} />
                  {sqlLoading ? 'Executing Statement...' : 'Execute DML Statement'}
                </button>
              </div>
            </form>

            {/* Results Grid / Status Feed */}
            {sqlResult && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-slideUp">
                
                {/* Result Status Header */}
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    {sqlResult.error ? (
                      <AlertTriangle className="w-4 h-4 text-rose-500" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                    <span>
                      {sqlResult.error 
                        ? 'Query execution rejected' 
                        : `DML Statement executed successfully: ${sqlResult.command}`}
                    </span>
                  </div>

                  {!sqlResult.error && sqlResult.rowCount !== null && (
                    <span className="text-[10px] bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded-full">
                      {sqlResult.rowCount} rows affected/returned
                    </span>
                  )}
                </div>

                {/* Case A: SQL execution error */}
                {sqlResult.error ? (
                  <div className="p-6 bg-rose-50/50 text-rose-700 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-rose-600" /> Postgres Engine Alert:
                    </p>
                    <pre className="text-xs bg-slate-900 text-rose-400 p-4 rounded-xl font-mono overflow-x-auto border border-slate-800 leading-relaxed whitespace-pre-wrap">
                      {sqlResult.error}
                    </pre>
                  </div>
                ) : (
                  /* Case B: SQL execution rows list (SELECT results) */
                  <div className="p-6 space-y-4">
                    {sqlResult.rows.length > 0 ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <FileSpreadsheet className="w-4 h-4 text-slate-400" /> Query Output Table
                          </span>
                        </div>

                        {/* Interactive DataGrid */}
                        <div className="border border-slate-100 rounded-xl overflow-hidden shadow-2xs">
                          <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                            <table className="w-full border-collapse text-left text-xs text-slate-700 font-medium">
                              <thead className="bg-slate-100 font-bold text-slate-800 border-b border-slate-200">
                                <tr>
                                  {sqlResult.fields.map((field, index) => (
                                    <th key={index} className="px-4 py-3 font-mono whitespace-nowrap">
                                      {field.name}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {sqlResult.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-slate-50/80 transition-all font-mono text-[11px]">
                                    {sqlResult.fields.map((field, fIdx) => {
                                      const val = row[field.name];
                                      return (
                                        <td key={fIdx} className="px-4 py-2.5 truncate max-w-[200px]" title={val !== null ? String(val) : 'NULL'}>
                                          {val === null ? (
                                            <span className="text-slate-300 italic">NULL</span>
                                          ) : typeof val === 'object' ? (
                                            JSON.stringify(val)
                                          ) : (
                                            String(val)
                                          )}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Case C: Query executed but returned no records (INSERT, UPDATE, DELETE, or SELECT with empty results) */
                      <div className="py-6 text-center text-slate-400 space-y-2">
                        <div className="p-3 bg-slate-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-slate-300">
                          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        </div>
                        <p className="text-sm font-semibold text-slate-700">DML Query successfully executed</p>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                          The SQL statement has run successfully. No output table rows were returned, which is typical for updates, deletions, or insertions.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* TAB 7: Backup & Portability Center */}
        {activeTab === 'backup' && (
          <BackupRestore
            onBackup={handleBackupData}
            onRestore={handleRestoreData}
            loadingData={loadingData}
            studentsCount={students.length}
            activitiesCount={activities.length}
            examsCount={exams.length}
            paymentsCount={payments.length}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-4 shrink-0 mt-12 text-center text-[11px] text-slate-400 font-medium">
        TutorHQ Student Ledger. Powered securely by your cloud hosted PostgreSQL database instance on Google Cloud.
      </footer>
    </div>
  );
}
