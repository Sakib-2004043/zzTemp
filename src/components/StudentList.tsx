import React, { useState } from 'react';
import { Student } from '../types';
import { Search, Plus, BookOpen, GraduationCap, UserPlus, Phone, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface StudentListProps {
  students: Student[];
  selectedStudentId: string | null;
  onSelectStudent: (sid: string) => void;
  onAddStudentClick: () => void;
}

export default function StudentList({
  students,
  selectedStudentId,
  onSelectStudent,
  onAddStudentClick,
}: StudentListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter students based on search term
  const filteredStudents = students.filter(student => {
    const term = searchTerm.toLowerCase();
    return (
      student.name.toLowerCase().includes(term) ||
      student.sid.toLowerCase().includes(term) ||
      (student.college && student.college.toLowerCase().includes(term)) ||
      (student.subject && student.subject.toLowerCase().includes(term)) ||
      (student.hscBatch && student.hscBatch.toLowerCase().includes(term))
    );
  });

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-100/90 shadow-[0_8px_30px_rgb(0,0,0,0.015)] h-full flex flex-col overflow-hidden" id="student-list-container">
      
      {/* Search & Actions Bar */}
      <div className="p-5 border-b border-slate-100 space-y-4 shrink-0 bg-slate-50/50">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="font-display font-bold text-slate-900 text-base">Student Roster</h3>
            <p className="text-[10px] text-slate-400 font-medium font-sans">Select profiles for deep analytics</p>
          </div>
          <span className="text-[11px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-2.5 py-0.5 rounded-full font-mono">
            {filteredStudents.length}/{students.length}
          </span>
        </div>

        <div className="flex gap-2">
          {/* Search Input */}
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, SID, batch..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200/80 rounded-2xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all shadow-3xs"
            />
          </div>

          {/* Add Student Quick Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onAddStudentClick}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-2xl transition-all cursor-pointer shadow-3xs hover:shadow-xs flex items-center justify-center gap-1 shrink-0 font-bold text-xs"
            title="Register new student"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </motion.button>
        </div>
      </div>

      {/* Student Cards List */}
      <div className="flex-grow overflow-y-auto divide-y divide-slate-50 p-3.5 space-y-2">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student, index) => {
            const isSelected = student.sid === selectedStudentId;
            return (
              <motion.div
                key={student.sid}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
                whileHover={{ y: -1 }}
                onClick={() => onSelectStudent(student.sid)}
                className={`p-4 rounded-2xl cursor-pointer text-left transition-all relative border ${
                  isSelected
                    ? 'bg-indigo-50/50 border-indigo-200 shadow-2xs'
                    : 'bg-white border-slate-100 hover:bg-slate-50/75 hover:border-slate-200/80'
                }`}
              >
                {/* Active Indicator bar */}
                {isSelected && (
                  <motion.div 
                    layoutId="activeStudentIndicator"
                    className="absolute left-0 top-3 bottom-3 w-1.5 bg-indigo-600 rounded-r-full"
                  />
                )}

                <div className="space-y-2.5 pl-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-[9px] font-extrabold text-indigo-700 bg-indigo-50/80 border border-indigo-100/60 px-2 py-0.5 rounded-md uppercase tracking-wider font-mono">
                        {student.sid}
                      </span>
                      <h4 className="font-sans font-bold text-slate-800 text-sm leading-tight">
                        {student.name}
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-lg shrink-0 uppercase tracking-wider font-mono">
                      {student.hscBatch || 'HSC'}
                    </span>
                  </div>

                  {/* College and Subject */}
                  <div className="space-y-1 text-xs text-slate-500 font-medium">
                    {student.college && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{student.college}</span>
                      </div>
                    )}
                    {student.subject && (
                      <div className="flex items-center gap-2 text-slate-500">
                        <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{student.subject}</span>
                      </div>
                    )}
                  </div>

                  {/* Group / Mobile Footer */}
                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-50">
                    <span className="font-semibold text-slate-400">
                      Group: <span className="text-slate-700 font-bold">{student.group || 'N/A'}</span>
                    </span>
                    {student.mobile && (
                      <span className="flex items-center gap-1 text-slate-500 font-medium font-mono">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {student.mobile}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="py-16 px-4 text-center text-slate-400 space-y-3">
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-slate-300">
              <UserPlus className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-slate-700">No student matched</p>
              <p className="text-[11px]">Adjust filter parameters or spelling</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
