import React from 'react';
import { Student, Exam } from '../types';
import { 
  Phone, Calendar, Layers, Hash, BookOpen, MapPin, Trophy, FileText, Download 
} from 'lucide-react';

interface StudentDossierProps {
  student: Student;
  studentExams: Exam[];
  reportMonth: string;
  setReportMonth: (month: string) => void;
  isGeneratingPdf: boolean;
  onGeneratePdf: () => void;
}

export default function StudentDossier({
  student,
  studentExams,
  reportMonth,
  setReportMonth,
  isGeneratingPdf,
  onGeneratePdf,
}: StudentDossierProps) {
  return (
    <div className="lg:col-span-4 space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-3xs space-y-5" id="profile-meta-card">
        <h3 className="font-display font-bold text-slate-800 text-sm">Student Dossier</h3>

        <div className="space-y-4 text-xs text-slate-600">
          {/* College */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-medium text-[10px] uppercase tracking-wider">College</span>
              <span className="font-bold text-slate-800 text-xs">{student.college || 'N/A'}</span>
            </div>
          </div>

          {/* HSC Batch */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-medium text-[10px] uppercase tracking-wider">HSC Batch</span>
              <span className="font-bold text-slate-800 text-xs">{student.hscBatch || 'N/A'}</span>
            </div>
          </div>

          {/* Group */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
              <Hash className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-medium text-[10px] uppercase tracking-wider">Academic Group</span>
              <span className="font-bold text-slate-800 text-xs">{student.group || 'N/A'}</span>
            </div>
          </div>

          {/* Subject */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400 block font-medium text-[10px] uppercase tracking-wider">Tuitioned Subject</span>
              <span className="font-bold text-slate-800 text-xs">{student.subject || 'N/A'}</span>
            </div>
          </div>

          {/* Mobile */}
          {student.mobile && (
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-slate-400 block font-medium text-[10px] uppercase tracking-wider">Mobile Number</span>
                <span className="font-bold text-slate-850 text-xs">{student.mobile}</span>
              </div>
            </div>
          )}

          {/* Guardians Phone */}
          {student.guardiansPhone && (
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                <Phone className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <span className="text-slate-400 block font-medium text-[10px] uppercase tracking-wider">Guardians Phone Number</span>
                <span className="font-bold text-slate-850 text-xs">{student.guardiansPhone}</span>
              </div>
            </div>
          )}

          {/* Address */}
          {student.address && (
            <div className="flex items-center gap-3 border-t border-slate-50 pt-3">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-slate-400 block font-medium text-[10px] uppercase tracking-wider">Address</span>
                <span className="font-medium text-slate-750 text-xs">{student.address}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Smart Exam Stats (ONLY IF student has exams logged) */}
      {studentExams.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-3xs space-y-4 animate-fadeIn" id="smart-exam-stats">
          <div className="flex items-center gap-2">
            <Trophy className="w-4.5 h-4.5 text-amber-500" />
            <h3 className="font-display font-bold text-slate-800 text-sm">Exam Performance Summary</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-amber-50/40 rounded-xl border border-amber-100/50">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Average Score</span>
              <span className="text-base font-display font-black text-amber-700">
                {(() => {
                  const presentExams = studentExams.filter(e => e.status === 'Present');
                  if (presentExams.length === 0) return 'N/A';
                  const avgPct = presentExams.reduce((acc, curr) => {
                    const pct = curr.totalMarks > 0 ? (curr.obtainedMarks || 0) / curr.totalMarks : 0;
                    return acc + pct;
                  }, 0) / presentExams.length;
                  return `${Math.round(avgPct * 100)}%`;
                })()}
              </span>
            </div>

            <div className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-100/50">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider font-sans">Attendance</span>
              <span className="text-base font-display font-black text-indigo-700">
                {(() => {
                  const total = studentExams.length;
                  const present = studentExams.filter(e => e.status === 'Present').length;
                  return total > 0 ? `${Math.round((present / total) * 100)}%` : '0%';
                })()}
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-600 font-medium space-y-2 pt-2 border-t border-slate-50">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Exams Logged:</span>
              <span className="text-slate-800 font-bold">{studentExams.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Highest Percentage:</span>
              <span className="text-emerald-600 font-bold">
                {(() => {
                  const presentExams = studentExams.filter(e => e.status === 'Present' && e.obtainedMarks !== undefined && e.obtainedMarks !== null);
                  if (presentExams.length === 0) return 'N/A';
                  const maxPct = Math.max(...presentExams.map(e => e.totalMarks > 0 ? (e.obtainedMarks || 0) / e.totalMarks : 0));
                  return `${Math.round(maxPct * 100)}%`;
                })()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Academic Report Card (PDF) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-3xs space-y-4 animate-fadeIn" id="pdf-report-card">
        <div className="flex items-center gap-2">
          <FileText className="w-4.5 h-4.5 text-indigo-600" />
          <h3 className="font-display font-bold text-slate-800 text-sm">Academic Report (PDF)</h3>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Generate a polished, graphical PDF performance report card for this student for a specific month. All payment/financial details are completely excluded.
        </p>
        <div className="space-y-3 pt-1">
          <div>
            <label htmlFor="report-month" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Select Month
            </label>
            <input
              id="report-month"
              type="month"
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-medium"
            />
          </div>
          <button
            type="button"
            onClick={onGeneratePdf}
            disabled={isGeneratingPdf}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs shadow-indigo-100"
          >
            <Download className="w-3.5 h-3.5" />
            {isGeneratingPdf ? 'Generating PDF...' : 'Download Report (PDF)'}
          </button>
        </div>
      </div>
    </div>
  );
}
