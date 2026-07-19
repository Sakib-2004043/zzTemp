import React, { useState } from 'react';
import { Student, Activity, Exam, Payment } from '../types';
import { 
  Edit, Trash2, BookOpen, ClipboardList, Banknote, ArrowLeft 
} from 'lucide-react';
import StudentDossier from './StudentDossier';
import LessonsTracker from './LessonsTracker';
import ExamsLedger from './ExamsLedger';
import PaymentsLedger from './PaymentsLedger';
import { generatePdfReport } from '../utils/pdfGenerator';

interface StudentDetailProps {
  student: Student;
  activities: Activity[];
  exams: Exam[];
  payments: Payment[];
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (sid: string) => void;
  onAddActivity: (activity: Activity) => void;
  onDeleteActivity: (aid: string) => void;
  onUpdateActivity: (activity: Activity) => void;
  onAddExam: (exam: Exam) => void;
  onDeleteExam: (eid: string) => void;
  onUpdateExam: (exam: Exam) => void;
  onAddPayment: (payment: Payment) => void;
  onDeletePayment: (pid: string) => void;
  onUpdatePayment: (payment: Payment) => void;
  onBackToList?: () => void; // for mobile views
}

export default function StudentDetail({
  student,
  activities,
  exams,
  payments,
  onEditStudent,
  onDeleteStudent,
  onAddActivity,
  onDeleteActivity,
  onUpdateActivity,
  onAddExam,
  onDeleteExam,
  onUpdateExam,
  onAddPayment,
  onDeletePayment,
  onUpdatePayment,
  onBackToList,
}: StudentDetailProps) {
  // Tab control inside detail view: "lessons", "exams", or "payments"
  const [detailTab, setDetailTab] = useState<'lessons' | 'exams' | 'payments'>('lessons');

  // PDF Report Generation States
  const [reportMonth, setReportMonth] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Filter student's own exams for summary
  const studentExams = exams.filter(e => e.studentSid === student.sid);

  const handleGeneratePdf = () => {
    generatePdfReport(student, activities, exams, reportMonth, setIsGeneratingPdf);
  };

  return (
    <div className="space-y-6" id={`student-detail-${student.sid}`}>
      {/* Upper header section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBackToList && (
            <button 
              onClick={onBackToList}
              className="p-2 -ml-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl lg:hidden"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                {student.sid}
              </span>
              <h2 className="text-xl font-display font-bold text-slate-800">{student.name}</h2>
            </div>
            <p className="text-xs text-indigo-600 font-medium mt-1">
              {student.college || 'No college specified'} • {student.hscBatch || 'No batch specified'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => onEditStudent(student)}
            className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5 text-slate-400" />
            Edit Profile
          </button>
          <button
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete student ${student.name} (${student.sid}) and all activity logs?`)) {
                onDeleteStudent(student.sid);
              }
            }}
            className="px-3.5 py-2 border border-rose-200 hover:bg-rose-50/50 text-rose-600 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            Delete Student
          </button>
        </div>
      </div>

      {/* Grid: Details Metadata Panel (Left) & Activity Feed (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Card & Parameters (col-span-4) */}
        <StudentDossier 
          student={student}
          studentExams={studentExams}
          reportMonth={reportMonth}
          setReportMonth={setReportMonth}
          isGeneratingPdf={isGeneratingPdf}
          onGeneratePdf={handleGeneratePdf}
        />

        {/* Dynamic Detail Workspace (col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Sub-navigation tab selectors */}
          <div className="flex bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/40 gap-1.5 shadow-3xs max-w-xl">
            <button
              onClick={() => setDetailTab('lessons')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                detailTab === 'lessons'
                  ? 'bg-white text-indigo-700 shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Lessons Tracker ({activities.filter(a => a.studentSid === student.sid).length})
            </button>
            <button
              onClick={() => setDetailTab('exams')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                detailTab === 'exams'
                  ? 'bg-white text-indigo-700 shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Smart Exams ({exams.filter(e => e.studentSid === student.sid).length})
            </button>
            <button
              onClick={() => setDetailTab('payments')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                detailTab === 'payments'
                  ? 'bg-white text-indigo-700 shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <Banknote className="w-3.5 h-3.5" />
              Payments ({payments.filter(p => p.studentSid === student.sid).length})
            </button>
          </div>

          {detailTab === 'lessons' && (
            <LessonsTracker 
              student={student}
              activities={activities}
              onAddActivity={onAddActivity}
              onDeleteActivity={onDeleteActivity}
              onUpdateActivity={onUpdateActivity}
            />
          )}

          {detailTab === 'exams' && (
            <ExamsLedger 
              student={student}
              exams={exams}
              onAddExam={onAddExam}
              onDeleteExam={onDeleteExam}
              onUpdateExam={onUpdateExam}
            />
          )}

          {detailTab === 'payments' && (
            <PaymentsLedger 
              student={student}
              payments={payments}
              onAddPayment={onAddPayment}
              onDeletePayment={onDeletePayment}
              onUpdatePayment={onUpdatePayment}
            />
          )}
        </div>
      </div>
    </div>
  );
}
