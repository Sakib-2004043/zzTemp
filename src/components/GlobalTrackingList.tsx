import React, { useState, useMemo } from 'react';
import { Student, Activity } from '../types';
import { 
  Calendar, Users, BookOpen, Clock, CheckCircle2, XCircle, Search, 
  ArrowUpDown, Filter, GraduationCap, Award, Percent, ClipboardList
} from 'lucide-react';

interface GlobalTrackingListProps {
  activities: Activity[];
  students: Student[];
  onSelectStudent: (sid: string) => void;
}

export default function GlobalTrackingList({ activities, students, onSelectStudent }: GlobalTrackingListProps) {
  const formatMark = (value?: number | null) => {
    if (value === undefined || value === null) {
      return 'N/A';
    }

    return value.toFixed(2);
  };

  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentSid, setSelectedStudentSid] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'hw' | 'cw'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Helper mapping: SID -> Student Object
  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach(s => map.set(s.sid, s));
    return map;
  }, [students]);

  // Unique lists for filter dropdowns
  const activeMonths = useMemo(() => {
    const months = activities.map(a => a.date.substring(0, 7));
    return Array.from(new Set(months)).sort().reverse();
  }, [activities]);

  // Toggle sorting helper
  const handleSort = (field: 'date' | 'name' | 'hw' | 'cw') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Filtered and sorted tracking list
  const filteredActivities = useMemo(() => {
    return activities
      .filter(act => {
        const student = studentMap.get(act.studentSid);
        const name = student ? student.name.toLowerCase() : '';
        const sid = act.studentSid.toLowerCase();
        const sub = (act.subjectTuitioned || '').toLowerCase();
        const comment = (act.comment || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        // Search term matching
        const matchesSearch = 
          name.includes(search) || 
          sid.includes(search) || 
          sub.includes(search) || 
          comment.includes(search) || 
          act.date.includes(search);

        // Student dropdown filter
        const matchesStudent = selectedStudentSid === 'ALL' || act.studentSid === selectedStudentSid;

        // Month filter
        const matchesMonth = !selectedMonth || act.date.startsWith(selectedMonth);

        // Status filter
        const matchesStatus = selectedStatus === 'ALL' || act.status === selectedStatus;

        return matchesSearch && matchesStudent && matchesMonth && matchesStatus;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'date') {
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'name') {
          const nameA = studentMap.get(a.studentSid)?.name || '';
          const nameB = studentMap.get(b.studentSid)?.name || '';
          comparison = nameA.localeCompare(nameB);
        } else if (sortBy === 'hw') {
          const hwA = a.hwMarks ?? 0;
          const hwB = b.hwMarks ?? 0;
          comparison = hwA - hwB;
        } else if (sortBy === 'cw') {
          const cwA = a.cwMarks ?? 0;
          const cwB = b.cwMarks ?? 0;
          comparison = cwA - cwB;
        }

        if (comparison === 0) {
          // Stable fallback sorting
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [activities, studentMap, searchTerm, selectedStudentSid, selectedMonth, selectedStatus, sortBy, sortOrder]);

  // Aggregate stats on filtered data
  const stats = useMemo(() => {
    const total = filteredActivities.length;
    if (total === 0) return { attendanceRate: 0, avgHw: 0, avgCw: 0, presentCount: 0, absentCount: 0 };

    const present = filteredActivities.filter(a => a.status === 'Present');
    const presentCount = present.length;
    const absentCount = total - presentCount;
    const attendanceRate = Math.round((presentCount / total) * 100);

    const hwValid = present.filter(a => a.hwMarks !== undefined && a.hwMarks !== null);
    const avgHw = hwValid.length > 0 
      ? Math.round((hwValid.reduce((sum, a) => sum + (a.hwMarks || 0), 0) / hwValid.length) * 100) / 100
      : 0;

    const cwValid = present.filter(a => a.cwMarks !== undefined && a.cwMarks !== null);
    const avgCw = cwValid.length > 0 
      ? Math.round((cwValid.reduce((sum, a) => sum + (a.cwMarks || 0), 0) / cwValid.length) * 100) / 100
      : 0;

    return { attendanceRate, avgHw, avgCw, presentCount, absentCount };
  }, [filteredActivities]);

  return (
    <div className="space-y-6" id="global-tracking-dashboard">
      {/* Top Banner & Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Unified Student Tracking Feed</h2>
          <p className="text-xs text-slate-500 font-medium">Daily lesson summaries, attendance status, and coursework performance logged across all students.</p>
        </div>
        <div className="text-xs text-slate-400 bg-slate-100 font-bold px-3 py-1.5 rounded-xl font-mono">
          Total Logs: {filteredActivities.length}
        </div>
      </div>

      {/* Aggregate Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Lessons Covered</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-slate-800">{filteredActivities.length}</span>
            <ClipboardList className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">{stats.presentCount} present • {stats.absentCount} absent</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Avg Attendance Rate</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-emerald-600">{stats.attendanceRate}%</span>
            <Percent className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="w-full bg-slate-100 h-1 rounded-full mt-2 overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: `${stats.attendanceRate}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Avg Homework Score</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-amber-600">{stats.avgHw.toFixed(2)}</span>
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">From Present log records</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Avg Classwork Score</span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-display font-black text-blue-600">{stats.avgCw.toFixed(2)}</span>
            <GraduationCap className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">From active classroom practice</p>
        </div>
      </div>

      {/* Filter Toolbar Card */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Text Search input */}
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search topic, comment, or date..."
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

          {/* Month filter select */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="">All Months</option>
              {activeMonths.map(m => {
                const [y, mm] = m.split('-');
                const d = new Date(Number(y), Number(mm) - 1, 1);
                const monthName = d.toLocaleString('default', { month: 'long', year: 'numeric' });
                return <option key={m} value={m}>{monthName}</option>;
              })}
            </select>
          </div>

          {/* Status filter selector */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Records Table */}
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
                    Date {sortBy === 'date' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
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
                <th className="px-6 py-4 font-semibold font-display">Batch & Subject</th>
                <th className="px-6 py-4 font-semibold font-display">Attendance</th>
                <th className="px-6 py-4 font-semibold font-display">Subject / Topic Covered</th>
                <th 
                  onClick={() => handleSort('hw')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition-all font-semibold font-display text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    HW Marks {sortBy === 'hw' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('cw')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition-all font-semibold font-display text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    CW Marks {sortBy === 'cw' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
                  </div>
                </th>
                <th className="px-6 py-4 font-semibold font-display">Remarks / Comment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredActivities.length > 0 ? (
                filteredActivities.map((act) => {
                  const student = studentMap.get(act.studentSid);
                  const isAbsent = act.status === 'Absent';
                  
                  return (
                    <tr key={act.aid} className="hover:bg-slate-50/50 transition-all">
                      {/* Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-500 font-mono">
                        {act.date}
                      </td>

                      {/* Student Name */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => onSelectStudent(act.studentSid)}
                          className="text-left hover:text-indigo-600 focus:outline-hidden cursor-pointer"
                        >
                          <div className="font-bold text-slate-800">{student?.name || 'Unknown Student'}</div>
                          <div className="text-[10px] font-bold text-slate-400 font-mono mt-0.5">{act.studentSid}</div>
                        </button>
                      </td>

                      {/* Batch & Subject */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs font-bold text-slate-600">{student?.hscBatch || 'N/A'}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{student?.subject || 'N/A'}</div>
                      </td>

                      {/* Attendance */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold shadow-3xs ${
                          isAbsent 
                            ? 'bg-rose-50 text-rose-700 border border-rose-100' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {isAbsent ? (
                            <>
                              <XCircle className="w-3 h-3 text-rose-500" />
                              Absent
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              Present
                            </>
                          )}
                        </span>
                      </td>

                      {/* Subject / Topic */}
                      <td className="px-6 py-4">
                        <div className={`text-xs max-w-[200px] truncate ${isAbsent ? 'text-slate-350 italic font-normal' : 'font-bold text-slate-800'}`} title={act.subjectTuitioned}>
                          {act.subjectTuitioned || 'N/A'}
                        </div>
                      </td>

                      {/* HW Marks */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {isAbsent ? (
                          <span className="text-slate-350 italic font-mono">-</span>
                        ) : act.hwMarks !== undefined && act.hwMarks !== null ? (
                          <span className="px-2 py-0.5 bg-amber-50 text-amber-700 font-mono font-bold text-[11px] rounded-md border border-amber-100">
                            {formatMark(act.hwMarks)}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic font-mono">-</span>
                        )}
                      </td>

                      {/* CW Marks */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {isAbsent ? (
                          <span className="text-slate-350 italic font-mono">-</span>
                        ) : act.cwMarks !== undefined && act.cwMarks !== null ? (
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-mono font-bold text-[11px] rounded-md border border-blue-100">
                            {formatMark(act.cwMarks)}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic font-mono">-</span>
                        )}
                      </td>

                      {/* Comment */}
                      <td className="px-6 py-4">
                        <p className="text-[11px] text-slate-500 max-w-[220px] truncate leading-relaxed font-medium" title={act.comment || ''}>
                          {act.comment ? act.comment : <span className="text-slate-300 italic">No comment recorded</span>}
                        </p>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Clock className="w-8 h-8 text-slate-300" />
                      <p className="text-sm text-slate-600 font-bold">No daily logs found matching criteria</p>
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
