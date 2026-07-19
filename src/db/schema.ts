import { relations } from 'drizzle-orm';
import { doublePrecision, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const students = pgTable('students', {
  sid: text('sid').primaryKey(), // Custom Student ID, e.g., "S001" entered manually
  name: text('name').notNull(),
  college: text('college'),
  hscBatch: text('hsc_batch'),
  subject: text('subject'),
  group: text('student_group'), // avoids SQL reserved word 'group'
  mobile: text('mobile'),
  guardiansPhone: text('guardians_phone'),
  address: text('address'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const studentActivities = pgTable('student_activities', {
  aid: text('aid').primaryKey(), // "AID will be D_time.now() (e.g. D_135131351)"
  studentSid: text('student_sid').references(() => students.sid, { onDelete: 'cascade', onUpdate: 'cascade' }).notNull(),
  date: text('date').notNull(), // format YYYY-MM-DD
  status: text('status').notNull(), // "Present" or "Absent"
  subjectTuitioned: text('subject_tuitioned'),
  hwMarks: doublePrecision('hw_marks'),
  cwMarks: doublePrecision('cw_marks'),
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const studentsRelations = relations(students, ({ many }) => ({
  activities: many(studentActivities),
  exams: many(exams),
  payments: many(payments),
}));

export const studentActivitiesRelations = relations(studentActivities, ({ one }) => ({
  student: one(students, {
    fields: [studentActivities.studentSid],
    references: [students.sid],
  }),
}));

export const exams = pgTable('exams', {
  eid: text('eid').primaryKey(),
  studentSid: text('student_sid').references(() => students.sid, { onDelete: 'cascade', onUpdate: 'cascade' }).notNull(),
  date: text('date').notNull(), // format YYYY-MM-DD
  subjectAndTopic: text('subject_and_topic').notNull(),
  status: text('status').notNull(), // "Present" or "Absent"
  totalMarks: integer('total_marks').notNull(),
  obtainedMarks: integer('obtained_marks'),
  remarks: text('remarks'),
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const examsRelations = relations(exams, ({ one }) => ({
  student: one(students, {
    fields: [exams.studentSid],
    references: [students.sid],
  }),
}));

export const payments = pgTable('payments', {
  pid: text('pid').primaryKey(),
  studentSid: text('student_sid').references(() => students.sid, { onDelete: 'cascade', onUpdate: 'cascade' }).notNull(),
  date: text('date').notNull(), // format YYYY-MM-DD
  amount: integer('amount').notNull(), // in taka
  paymentMonth: text('payment_month').notNull(), // format YYYY-MM (e.g., "2026-07")
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  student: one(students, {
    fields: [payments.studentSid],
    references: [students.sid],
  }),
}));
