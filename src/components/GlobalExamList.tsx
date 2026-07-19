import React, { useState, useMemo } from 'react';
import { Student, Exam } from '../types';
import { 
  Award, Calendar, Users, Trophy, Percent, Search, 
  ArrowUpDown, Filter, Sparkles, ClipboardList, CheckCircle2, AlertTriangle, AlertCircle
} from 'lucide-react';

interface GlobalExamListProps {
  exams: Exam[];
  students: Student[];
  onSelectStudent: (sid: string) => void;
}

export default function GlobalExamList({ exams, students, onSelectStudent }: GlobalExamListProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentSid, setSelectedStudentSid] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'percentage' | 'obtained'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Helper mapping: SID -> Student Object
  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach(s => map.set(s.sid, s));
    return map;
  }, [students]);

  // Toggle sorting helper
  const handleSort = (field: 'date' | 'name' | 'percentage' | 'obtained') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Filtered and sorted exams list
  const filteredExams = useMemo(() => {
    return exams
      .filter(ex => {
        const student = studentMap.get(ex.studentSid);
        const name = student ? student.name.toLowerCase() : '';
        const sid = ex.studentSid.toLowerCase();
        const topic = (ex.subjectAndTopic || '').toLowerCase();
        const remarks = (ex.remarks || '').toLowerCase();
        const comment = (ex.comment || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        const matchesSearch = 
          name.includes(search) || 
          sid.includes(search) || 
          topic.includes(search) || 
          remarks.includes(search) || 
          comment.includes(search) ||
          ex.date.includes(search);

        const matchesStudent = selectedStudentSid === 'ALL' || ex.studentSid === selectedStudentSid;
        const matchesStatus = selectedStatus === 'ALL' || ex.status === selectedStatus;

        return matchesSearch && matchesStudent && matchesStatus;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'date') {
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'name') {
          const nameA = studentMap.get(a.studentSid)?.name || '';
          const nameB = studentMap.get(b.studentSid)?.name || '';
          comparison = nameA.localeCompare(nameB);
        } else if (sortBy === 'obtained') {
          const obtA = a.obtainedMarks ?? 0;
          const obtB = b.obtainedMarks ?? 0;
          comparison = obtA - obtB;
        } else if (sortBy === 'percentage') {
          const pctA = a.totalMarks > 0 ? (a.obtainedMarks ?? 0) / a.totalMarks : 0;
          const pctB = b.totalMarks > 0 ? (b.obtainedMarks ?? 0) / b.totalMarks : 0;
          comparison = pctA - pctB;
        }

        if (comparison === 0) {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [exams, studentMap, searchTerm, selectedStudentSid, selectedStatus, sortBy, sortOrder]);

  // Aggregate stats on exams
  const stats = useMemo(() => {
    const total = filteredExams.length;
    if (total === 0) return { avgPercentage: 0, highestPercentage: 0, passCount: 0, failCount: 0, presentCount: 0 };

    const presentExams = filteredExams.filter(e => e.status === 'Present');
    const presentCount = presentExams.length;

    let totalPctSum = 0;
    let highestPct = 0;
    let passCount = 0; // > 50%
    let failCount = 0;

    presentExams.forEach(e => {
      const pct = e.totalMarks > 0 ? (e.obtainedMarks ?? 0) / e.totalMarks : 0;
      totalPctSum += pct;
      if (pct > highestPct) highestPct = pct;

      if (pct >= 0.5) {
        passCount++;
      } else {
        failCount++;
      }
    });

    const avgPercentage = presentCount > 0 ? Math.round((totalPctSum / presentCount) * 100) : 0;
    const highestPercentage = Math.round(highestPct * 100);

    return {
      avgPercentage,
      highestPercentage,
      passCount,
      failCount,
      presentCount,
      absentCount: total - presentCount
    };
  }, [filteredExams]);

  return (
    <div className="space-y-6" id="global-exams-dashboard">
      {/* Top Banner & Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Global Exams Dashboard</h2>
          <p className="text-xs text-slate-500 font-medium">Detailed grading history, success metrics, and class performance averages across all student evaluation tests.</p>
        </div>
        <div className="text-xs text-slate-400 bg-slate-100 font-bold px-3 py-1.5 rounded-xl font-mono">
          Total Exams Logged: {filteredExams.length}
        </div>
      </div>

      {/* Analytics Widgets Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Evaluations Held</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-slate-800">{filteredExams.length}</span>
            <ClipboardList className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">{stats.presentCount} attended • {stats.absentCount} absent</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Average Exam Score</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-indigo-600">{stats.avgPercentage}%</span>
            <Percent className="w-5 h-5 text-indigo-500" />
          </div>
          <div className="w-full bg-slate-100 h-1 rounded-full mt-2 overflow-hidden">
            <div className="bg-indigo-500 h-full" style={{ width: `${stats.avgPercentage}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Highest Score Achieved</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-emerald-600">{stats.highestPercentage}%</span>
            <Trophy className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" /> Top tier evaluation results
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Pass/Improvement Split</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-slate-800">
              {stats.passCount} <span className="text-xs text-slate-400">/ {stats.failCount}</span>
            </span>
            <Award className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Pass rate of 50% marks benchmark</p>
        </div>
      </div>

      {/* Filter and controls panel */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Text Search input */}
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search subject, topic, remarks..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Student Filter dropdown */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Users className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedStudentSid}
              onChange={(e) => setSelectedStudentSid(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Students</option>
              {students.map(s => (
                <option key={s.sid} value={s.sid}>{s.name} ({s.sid})</option>
              ))}
            </select>
          </div>

          {/* Attendance Status Filter select */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Attendance Statuses</option>
              <option value="Present">Attended (Present)</option>
              <option value="Absent">Unattended (Absent)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Exams Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs text-slate-600">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold uppercase text-slate-400 select-none">
              <tr>
                <th 
                  onClick={() => handleSort('date')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition-all font-semibold font-display"
                >
                  <div className="flex items-center gap-1">
                    Exam Date {sortBy === 'date' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('name')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition-all font-semibold font-display"
                >
                  <div className="flex items-center gap-1">
                    Student {sortBy === 'name' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
                  </div>
                </th>
                <th className="px-6 py-4 font-semibold font-display">HSC Batch</th>
                <th className="px-6 py-4 font-semibold font-display">Exam Topic / Syllabus</th>
                <th className="px-6 py-4 font-semibold font-display text-center">Status</th>
                <th 
                  onClick={() => handleSort('obtained')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition-all font-semibold font-display text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    Marks Obtained {sortBy === 'obtained' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('percentage')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition-all font-semibold font-display text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    Score % {sortBy === 'percentage' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
                  </div>
                </th>
                <th className="px-6 py-4 font-semibold font-display">Remarks & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredExams.length > 0 ? (
                filteredExams.map((ex) => {
                  const student = studentMap.get(ex.studentSid);
                  const isAbsent = ex.status === 'Absent';
                  
                  // Compute grade percentage color indicators
                  const percentage = ex.totalMarks > 0 ? ((ex.obtainedMarks ?? 0) / ex.totalMarks) * 100 : 0;
                  
                  let pctBg = 'bg-slate-50 text-slate-500 border-slate-100';
                  if (!isAbsent) {
                    if (percentage >= 80) pctBg = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                    else if (percentage >= 50) pctBg = 'bg-indigo-50 text-indigo-700 border-indigo-100';
                    else pctBg = 'bg-rose-50 text-rose-700 border-rose-100';
                  }

                  return (
                    <tr key={ex.eid} className="hover:bg-slate-50/50 transition-all">
                      {/* Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-500 font-mono">
                        {ex.date}
                      </td>

                      {/* Student Name */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => onSelectStudent(ex.studentSid)}
                          className="text-left hover:text-indigo-600 focus:outline-hidden cursor-pointer"
                        >
                          <div className="font-bold text-slate-800">{student?.name || 'Unknown Student'}</div>
                          <div className="text-[10px] font-bold text-slate-400 font-mono mt-0.5">{ex.studentSid}</div>
                        </button>
                      </td>

                      {/* Batch */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs font-bold text-slate-600">{student?.hscBatch || 'N/A'}</span>
                      </td>

                      {/* Exam Topic */}
                      <td className="px-6 py-4">
                        <div className={`text-xs max-w-[220px] truncate ${isAbsent ? 'text-slate-350 italic font-normal' : 'font-bold text-slate-850'}`} title={ex.subjectAndTopic}>
                          {ex.subjectAndTopic || 'N/A'}
                        </div>
                      </td>

                      {/* Exam Status */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                          isAbsent 
                            ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                            : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        }`}>
                          {isAbsent ? 'Absent' : 'Present'}
                        </span>
                      </td>

                      {/* Marks Obtained / Total */}
                      <td className="px-6 py-4 whitespace-nowrap text-center font-mono font-bold text-xs text-slate-800">
                        {isAbsent ? (
                          <span className="text-slate-350 italic">-</span>
                        ) : (
                          <span>
                            {ex.obtainedMarks} <span className="text-slate-400 font-normal">/ {ex.totalMarks}</span>
                          </span>
                        )}
                      </td>

                      {/* Score % */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {isAbsent ? (
                          <span className="text-slate-350 font-mono italic">-</span>
                        ) : (
                          <span className={`inline-block px-2 py-0.5 border rounded-md font-mono font-bold text-xs ${pctBg}`}>
                            {Math.round(percentage)}%
                          </span>
                        )}
                      </td>

                      {/* Remarks & Notes */}
                      <td className="px-6 py-4">
                        <div className="text-xs text-slate-500 max-w-[200px] truncate" title={ex.remarks || ex.comment || ''}>
                          {ex.remarks ? (
                            <span className="font-semibold text-slate-700">{ex.remarks}</span>
                          ) : ex.comment ? (
                            <span className="italic">{ex.comment}</span>
                          ) : (
                            <span className="text-slate-300 italic">No notes</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Trophy className="w-8 h-8 text-slate-300" />
                      <p className="text-sm text-slate-600 font-bold">No exam logs found matching criteria</p>
                      <p className="text-xs text-slate-400">Try modifying your search or dropdown filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
