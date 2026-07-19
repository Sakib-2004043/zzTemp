import React, { useState, useEffect } from 'react';
import { Student, Exam } from '../types';
import { generateExamId } from '../utils/id';
import { 
  Plus, X, ClipboardList, Sparkles, Calendar, Clock, Edit, Trash2 
} from 'lucide-react';

interface ExamsLedgerProps {
  student: Student;
  exams: Exam[];
  onAddExam: (exam: Exam) => void;
  onDeleteExam: (eid: string) => void;
  onUpdateExam: (exam: Exam) => void;
}

export default function ExamsLedger({
  student,
  exams,
  onAddExam,
  onDeleteExam,
  onUpdateExam,
}: ExamsLedgerProps) {
  const [showExamForm, setShowExamForm] = useState(false);
  const [examSearchTerm, setExamSearchTerm] = useState('');
  const [examSortBy, setExamSortBy] = useState<'date' | 'subject' | 'total' | 'obtained' | 'status'>('date');
  const [examSortOrder, setExamSortOrder] = useState<'asc' | 'desc'>('desc');
  const [examFilterDate, setExamFilterDate] = useState('');
  const [examFilterMonth, setExamFilterMonth] = useState('');

  // New/Editing Exam form states
  const [examDate, setExamDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [examSubjectAndTopic, setExamSubjectAndTopic] = useState('');
  const [examStatus, setExamStatus] = useState<string>('Present');
  const [examTotalMarks, setExamTotalMarks] = useState('10');
  const [examObtainedMarks, setExamObtainedMarks] = useState('');
  const [examRemarks, setExamRemarks] = useState('');
  const [examComment, setExamComment] = useState('');
  const [examFormError, setExamFormError] = useState('');
  const [editingExamEid, setEditingExamEid] = useState<string | undefined>(undefined);
  const [examToDelete, setExamToDelete] = useState<Exam | null>(null);
  const [tempEid, setTempEid] = useState(() => generateExamId());

  const resetExamForm = () => {
    setExamSubjectAndTopic('');
    setExamComment('');
    setExamTotalMarks('10');
    setExamObtainedMarks('');
    setExamStatus('Present');
    setExamRemarks('');
    setEditingExamEid(undefined);
    setExamFormError('');
    setShowExamForm(false);
  };

  const toggleExamForm = () => {
    if (showExamForm) {
      resetExamForm();
    } else {
      setTempEid(generateExamId());
      setShowExamForm(true);
    }
  };

  // Reset states when student.sid changes
  useEffect(() => {
    resetExamForm();
    setExamToDelete(null);
    setExamSearchTerm('');
    setExamFilterDate('');
    setExamFilterMonth('');
  }, [student.sid]);

  // Filter and sort exams
  const studentExams = exams
    .filter(e => e.studentSid === student.sid)
    .filter(e => {
      // 1. Text Search Filter
      let matchesText = true;
      if (examSearchTerm) {
        const term = examSearchTerm.toLowerCase();
        const sub = (e.subjectAndTopic || '').toLowerCase();
        const com = (e.comment || '').toLowerCase();
        const rem = (e.remarks || '').toLowerCase();
        const statusStr = e.status.toLowerCase();
        const dateStr = e.date.toLowerCase();

        // Month matches
        const monthNames = [
          'january', 'february', 'march', 'april', 'may', 'june',
          'july', 'august', 'september', 'october', 'november', 'december'
        ];
        const monthShortNames = [
          'jan', 'feb', 'mar', 'apr', 'may', 'jun',
          'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
        ];
        
        let matchesMonthText = false;
        const matchedMonthIdx = monthNames.findIndex(m => m.includes(term)) !== -1
          ? monthNames.findIndex(m => m.includes(term))
          : monthShortNames.findIndex(m => m.includes(term));
          
        if (matchedMonthIdx !== -1) {
          const formattedMonth = String(matchedMonthIdx + 1).padStart(2, '0');
          matchesMonthText = dateStr.includes(`-${formattedMonth}-`);
        }

        matchesText = sub.includes(term) || 
                      com.includes(term) || 
                      rem.includes(term) ||
                      statusStr.includes(term) || 
                      dateStr.includes(term) ||
                      matchesMonthText;
      }

      // 2. Specific Date Filter
      let matchesDate = true;
      if (examFilterDate) {
        matchesDate = e.date === examFilterDate;
      }

      // 3. Month & Year Filter
      let matchesMonth = true;
      if (examFilterMonth) {
        matchesMonth = e.date.startsWith(examFilterMonth);
      }

      return matchesText && matchesDate && matchesMonth;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (examSortBy === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (examSortBy === 'subject') {
        comparison = (a.subjectAndTopic || '').localeCompare(b.subjectAndTopic || '');
      } else if (examSortBy === 'total') {
        comparison = a.totalMarks - b.totalMarks;
      } else if (examSortBy === 'obtained') {
        const aObt = a.status === 'Absent' ? 0 : (a.obtainedMarks || 0);
        const bObt = b.status === 'Absent' ? 0 : (b.obtainedMarks || 0);
        comparison = aObt - bObt;
      } else if (examSortBy === 'status') {
        comparison = a.status.localeCompare(b.status);
      }

      if (comparison === 0) {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }

      return examSortOrder === 'asc' ? comparison : -comparison;
    });

  const handleExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (examStatus === 'Present' && !examSubjectAndTopic.trim()) {
      setExamFormError('Exam Subject and Topic is required when Present.');
      return;
    }

    if (examTotalMarks === '' || isNaN(Number(examTotalMarks)) || Number(examTotalMarks) < 0) {
      setExamFormError('Total marks must be a positive number.');
      return;
    }

    if (examStatus === 'Present' && (examObtainedMarks === '' || isNaN(Number(examObtainedMarks)) || Number(examObtainedMarks) < 0)) {
      setExamFormError('Obtained marks must be a valid number when Present.');
      return;
    }

    if (examStatus === 'Present' && Number(examObtainedMarks) > Number(examTotalMarks)) {
      setExamFormError('Obtained marks cannot exceed Total marks.');
      return;
    }

    const isAbsent = examStatus === 'Absent';
    const finalExam: Exam = {
      eid: tempEid,
      studentSid: student.sid,
      date: examDate,
      subjectAndTopic: isAbsent ? 'N/A' : examSubjectAndTopic.trim(),
      status: examStatus,
      totalMarks: Number(examTotalMarks),
      obtainedMarks: isAbsent ? 0 : (examObtainedMarks !== '' ? Number(examObtainedMarks) : undefined),
      remarks: examRemarks || undefined,
      comment: examComment.trim() || undefined,
    };

    if (editingExamEid) {
      onUpdateExam(finalExam);
    } else {
      onAddExam(finalExam);
    }

    resetExamForm();
  };

  const startEditExam = (exam: Exam) => {
    setEditingExamEid(exam.eid);
    setTempEid(exam.eid);
    setExamDate(exam.date);
    setExamStatus(exam.status);
    setExamSubjectAndTopic(exam.status === 'Absent' ? '' : exam.subjectAndTopic);
    setExamTotalMarks(String(exam.totalMarks));
    setExamObtainedMarks(exam.status === 'Absent' ? '0' : (exam.obtainedMarks !== undefined && exam.obtainedMarks !== null ? String(exam.obtainedMarks) : ''));
    setExamRemarks(exam.remarks || '');
    setExamComment(exam.comment || '');
    setShowExamForm(true);
    setExamFormError('');
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-2xs space-y-6 animate-fadeIn" id="exam-ledger-panel">
      {/* Exams Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-slate-800 text-base flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-600" />
            Smart Exam Ledger
          </h3>
          <p className="text-xs text-slate-500">Log topic-wise exams, status, marks, remarks, and tutor comments</p>
        </div>

        <button
          onClick={toggleExamForm}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-all cursor-pointer shadow-3xs"
        >
          {showExamForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {showExamForm ? (editingExamEid ? 'Cancel Editing' : 'Close Exam Logger') : 'Log New Exam'}
        </button>
      </div>

      {/* Quick Exam Form */}
      {showExamForm && (
        <form onSubmit={handleExamSubmit} className="p-5 bg-slate-50 rounded-xl border border-slate-100 space-y-4 animate-slideDown">
          <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {editingExamEid ? `Edit Exam Record (${editingExamEid})` : 'Log New Exam Record'}
          </h4>
          
          {examFormError && (
            <div className="p-2.5 bg-rose-50 text-rose-700 text-xs rounded-lg font-medium">{examFormError}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Exam ID (EID) - NOT EDITABLE */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                Exam ID (EID) <span className="text-[9px] text-slate-400 font-normal">(Non-editable)</span>
              </label>
              <input
                type="text"
                value={tempEid}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-500 cursor-not-allowed focus:outline-hidden"
              />
            </div>

            {/* Student ID (SID) - NOT EDITABLE */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                Student ID (SID) <span className="text-[9px] text-slate-400 font-normal">(Non-editable)</span>
              </label>
              <input
                type="text"
                value={student.sid}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-500 cursor-not-allowed focus:outline-hidden"
              />
            </div>

            {/* Exam Date Picker */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Exam Date</label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>

            {/* Attendance Status Selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Attendance Status</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExamStatus('Present');
                    if (examObtainedMarks === '0') setExamObtainedMarks('');
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    examStatus === 'Present'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-3xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Present
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExamStatus('Absent');
                    setExamObtainedMarks('0');
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    examStatus === 'Absent'
                      ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-3xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Absent
                </button>
              </div>
            </div>

            {/* Exam Subject And Topic */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Exam Subject & Topic</label>
              <input
                type="text"
                value={examStatus === 'Absent' ? 'N/A' : examSubjectAndTopic}
                onChange={(e) => setExamSubjectAndTopic(e.target.value)}
                disabled={examStatus === 'Absent'}
                placeholder="e.g. Physics - Projectile Motion"
                className="w-full px-3 py-2 bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>

            {/* Total Marks & Obtained Marks Row */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Marks</label>
                <input
                  type="number"
                  min="1"
                  value={examTotalMarks}
                  onChange={(e) => setExamTotalMarks(e.target.value)}
                  placeholder="e.g. 10"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Obtained Marks</label>
                <input
                  type="number"
                  min="0"
                  value={examStatus === 'Absent' ? '0' : examObtainedMarks}
                  onChange={(e) => setExamObtainedMarks(e.target.value)}
                  disabled={examStatus === 'Absent'}
                  placeholder="e.g. 8"
                  className="w-full px-3 py-2 bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Remarks */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Remarks / Rank</label>
              <input
                type="text"
                value={examRemarks}
                onChange={(e) => setExamRemarks(e.target.value)}
                placeholder="e.g. Excellent, Grade A, 1st in batch..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>

            {/* Comment */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Feedback Comment</label>
              <input
                type="text"
                value={examComment}
                onChange={(e) => setExamComment(e.target.value)}
                placeholder="e.g. Needs more practice in integration"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-200/50">
            <button
              type="button"
              onClick={resetExamForm}
              className="px-3.5 py-1.5 border border-slate-200 text-slate-500 hover:bg-white text-xs font-bold rounded-lg transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all cursor-pointer shadow-3xs"
            >
              {editingExamEid ? 'Save Changes' : 'Log Exam'}
            </button>
          </div>
        </form>
      )}

      {/* Exam Filter and sorting control bar */}
      <div className="space-y-6" id="exam-timeline">
        <div className="bg-slate-50 p-4 rounded-xl border border-[#f4f9f1] space-y-3 animate-fadeIn">
          {/* Search & Date Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Text search */}
            <div className="relative">
              <input
                type="text"
                value={examSearchTerm}
                onChange={(e) => setExamSearchTerm(e.target.value)}
                placeholder="Search subject, topic, remarks..."
                className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-100/50 transition-all placeholder:text-slate-400 font-medium font-sans"
              />
              {examSearchTerm && (
                <button
                  onClick={() => setExamSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer flex items-center"
                  type="button"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter by Specific Date */}
            <div className="relative flex items-center bg-white border border-slate-200 rounded-lg px-2.5 h-9 focus-within:ring-2 focus-within:ring-indigo-100/50 transition-all min-w-0">
              <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="date"
                value={examFilterDate}
                onChange={(e) => {
                  setExamFilterDate(e.target.value);
                  setExamFilterMonth(''); // Clear month filter if specific date is selected
                }}
                className="min-w-0 w-full h-full bg-transparent text-xs text-slate-700 focus:outline-hidden font-medium cursor-pointer py-0"
                title="Filter by Specific Exam Date"
              />
              {examFilterDate && (
                <button
                  onClick={() => setExamFilterDate('')}
                  className="ml-1.5 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                  title="Clear Date Filter"
                  type="button"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter by Month + Year */}
            <div className="relative flex items-center bg-white border border-slate-200 rounded-lg px-2.5 h-9 focus-within:ring-2 focus-within:ring-indigo-100/50 transition-all font-sans font-medium text-xs text-slate-700 min-w-0">
              <Clock className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="month"
                value={examFilterMonth}
                onChange={(e) => {
                  setExamFilterMonth(e.target.value);
                  setExamFilterDate(''); // Clear specific date filter if month is selected
                }}
                className="min-w-0 w-full h-full bg-transparent text-xs text-slate-700 focus:outline-hidden font-medium cursor-pointer py-0"
                title="Filter by Exam Month & Year"
              />
              {examFilterMonth && (
                <button
                  onClick={() => setExamFilterMonth('')}
                  className="ml-1.5 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                  title="Clear Month Filter"
                  type="button"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Sort Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-200/50">
            <div className="flex items-center gap-2 text-xs">
              {(examFilterDate || examFilterMonth || examSearchTerm) && (
                <button
                  onClick={() => {
                    setExamSearchTerm('');
                    setExamFilterDate('');
                    setExamFilterMonth('');
                  }}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-all cursor-pointer"
                  type="button"
                >
                  Reset Filters
                </button>
              )}
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Showing {studentExams.length} exams
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sort by:</span>
              <select
                value={examSortBy}
                onChange={(e) => setExamSortBy(e.target.value as any)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-100/50 transition-all cursor-pointer"
              >
                <option value="date">Date</option>
                <option value="subject">Subject / Topic</option>
                <option value="total">Total Marks</option>
                <option value="obtained">Obtained Marks</option>
                <option value="status">Status (Present/Absent)</option>
              </select>

              <button
                type="button"
                onClick={() => setExamSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1 transition-all cursor-pointer shadow-3xs"
                title={examSortOrder === 'asc' ? 'Sorting Ascending' : 'Sorting Descending'}
              >
                {examSortOrder === 'asc' ? '▲ Asc' : '▼ Desc'}
              </button>
            </div>
          </div>
        </div>

        {/* Smart Exam Cards View */}
        {studentExams.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {studentExams.map((exam) => {
              const isAbsent = exam.status === 'Absent';
              const scorePercentage = exam.status === 'Present' && exam.totalMarks > 0 
                ? Math.round(((exam.obtainedMarks || 0) / exam.totalMarks) * 100)
                : null;
              
              let pctColor = 'text-slate-500 bg-slate-50 border-slate-100';
              let scoreBg = 'bg-slate-50/50';
              if (scorePercentage !== null) {
                if (scorePercentage >= 80) {
                  pctColor = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
                  scoreBg = 'bg-emerald-50/30 border border-emerald-100/50';
                } else if (scorePercentage >= 50) {
                  pctColor = 'bg-amber-50 text-amber-700 border border-amber-200';
                  scoreBg = 'bg-amber-50/30 border border-amber-100/50';
                } else {
                  pctColor = 'bg-rose-50 text-rose-700 border border-rose-200';
                  scoreBg = 'bg-rose-50/30 border border-rose-100/50';
                }
              }

              return (
                <div 
                  key={exam.eid} 
                  className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-3xs hover:shadow-2xs hover:border-slate-300/80 transition-all flex flex-col justify-between relative group animate-fadeIn"
                >
                  <div>
                    {/* Top row: Date / ID and Status Badges */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                          {exam.eid}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {exam.date}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                          isAbsent ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        }`}>
                          {exam.status}
                        </span>
                      </div>
                    </div>

                    {/* Subject & Topic */}
                    <h4 className="font-bold text-slate-800 text-sm mb-3 font-sans leading-snug break-words">
                      {isAbsent ? (
                        <span className="text-slate-400 italic font-medium">No Exam (Absent)</span>
                      ) : (
                        exam.subjectAndTopic
                      )}
                    </h4>

                    {/* Marks Display Block */}
                    {!isAbsent && (
                      <div className={`p-2.5 rounded-lg border ${scoreBg} flex items-center justify-between mb-3.5`}>
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Score Info</p>
                          <div className="flex items-baseline gap-1">
                            <span className="text-sm font-black text-slate-800 font-mono">
                              {exam.obtainedMarks ?? 0}
                            </span>
                            <span className="text-xs text-slate-400 font-medium font-mono">
                              / {exam.totalMarks} marks
                            </span>
                          </div>
                        </div>
                        {scorePercentage !== null && (
                          <div className={`text-xs px-2.5 py-1 rounded-lg font-black font-mono ${pctColor}`}>
                            {scorePercentage}%
                          </div>
                        )}
                      </div>
                    )}

                    {/* Remarks & Comments Section */}
                    {(exam.remarks || exam.comment) ? (
                      <div className="space-y-1.5 border-t border-slate-100 pt-3">
                        {exam.remarks && (
                          <div>
                            <span className="inline-flex items-center px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-extrabold border border-indigo-100">
                              {exam.remarks}
                            </span>
                          </div>
                        )}
                        {exam.comment && (
                          <p className="text-xs text-slate-600 italic bg-slate-50/50 p-2 rounded-lg border border-dashed border-slate-150/60 leading-relaxed break-words">
                            "{exam.comment}"
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="border-t border-slate-100 pt-3">
                        <p className="text-[11px] text-slate-400 italic">No notes or comments added.</p>
                      </div>
                    )}
                  </div>

                  {/* Hover Actions */}
                  <div className="absolute right-3 top-3 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-1 bg-white/90 backdrop-blur-xs p-1 rounded-lg border border-slate-100 shadow-sm">
                      <button
                        onClick={() => startEditExam(exam)}
                        className="text-slate-400 hover:text-indigo-600 p-1 hover:bg-indigo-50 rounded-md transition-all cursor-pointer"
                        title="Edit exam"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setExamToDelete(exam)}
                        className="text-slate-400 hover:text-rose-500 p-1 hover:bg-rose-50 rounded-md transition-all cursor-pointer"
                        title="Delete exam"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <div className="p-3 bg-slate-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-slate-300">
              <ClipboardList className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium">No exam entries found</p>
            <p className="text-xs">Click "Log New Exam" to track exam performance levels.</p>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {examToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-scaleIn">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl shrink-0">
                  <Trash2 className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-slate-800 text-base">Delete Exam Record?</h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    You are about to permanently remove this academic exam score. This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs space-y-2.5 font-medium text-slate-600">
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Exam ID (EID)</span>
                  <span className="font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-100">{examToDelete.eid}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Date</span>
                  <span className="text-slate-800 font-bold">{examToDelete.date}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <span className="text-slate-400">Topic</span>
                  <span className="text-slate-800 font-bold break-all max-w-[200px] text-right">{examToDelete.subjectAndTopic}</span>
                </div>
                {examToDelete.status === 'Present' && (
                  <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                    <span className="text-slate-400">Score</span>
                    <span className="text-slate-800 font-bold">{examToDelete.obtainedMarks} / {examToDelete.totalMarks} ({Math.round(((examToDelete.obtainedMarks || 0) / examToDelete.totalMarks) * 100)}%)</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setExamToDelete(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                >
                  Cancel, Keep Exam
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteExam(examToDelete.eid);
                    setExamToDelete(null);
                  }}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer text-center shadow-xs shadow-rose-200"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
