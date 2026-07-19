import React from 'react';
import { Student, Activity } from '../../types';
import { Clock, ChevronRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface RecentTuitionLogsProps {
  students: Student[];
  recentActivities: Activity[];
  onSelectStudent: (sid: string) => void;
}

export default function RecentTuitionLogs({
  students,
  recentActivities,
  onSelectStudent,
}: RecentTuitionLogsProps) {
  const formatMark = (value?: number | null) => {
    if (value === undefined || value === null) {
      return 'N/A';
    }

    return value.toFixed(2);
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={itemVariants}
      className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-display font-bold text-slate-900 text-base">Recent Tuition Logs</h4>
          <p className="text-xs text-slate-500">Live feed of study session remarks and homework checklist</p>
        </div>
        <span className="text-xs text-indigo-600 font-bold flex items-center gap-1 cursor-pointer">
          Keep Track <ChevronRight className="w-4 h-4" />
        </span>
      </div>

      {/* List mapping */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recentActivities.length > 0 ? (
          recentActivities.map(act => {
            const student = students.find(s => s.sid === act.studentSid);
            const isAbsent = act.status === 'Absent';
            
            return (
              <motion.button
                key={act.aid}
                whileHover={{ scale: 1.01 }}
                onClick={() => student && onSelectStudent(student.sid)}
                className="text-left p-4 bg-slate-50/50 hover:bg-white border border-slate-100 hover:border-indigo-100 hover:shadow-xs transition-all duration-200 rounded-2xl flex items-start gap-3.5 group cursor-pointer"
              >
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  isAbsent 
                    ? 'bg-rose-50 text-rose-600' 
                    : 'bg-indigo-50 text-indigo-600'
                }`}>
                  <Clock className="w-4 h-4" />
                </div>
                <div className="overflow-hidden flex-grow space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors block truncate">
                      {student?.name || 'Unknown Student'}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 font-bold font-mono">
                      {act.date}
                    </span>
                  </div>
                  
                  <span className="text-xs text-slate-700 font-bold block truncate">
                    {act.subjectTuitioned || 'General Session'}
                  </span>

                  <div className="flex items-center gap-2 pt-1">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                      isAbsent 
                        ? 'bg-rose-100 text-rose-700' 
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {act.status}
                    </span>
                    
                    {!isAbsent && act.hwMarks !== null && act.hwMarks !== undefined && (
                      <span className="text-[9px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                        HW Marks: <span className="font-mono font-bold text-slate-800">{formatMark(act.hwMarks)}%</span>
                      </span>
                    )}
                    
                    {!isAbsent && act.cwMarks !== null && act.cwMarks !== undefined && (
                      <span className="text-[9px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                        CW Marks: <span className="font-mono font-bold text-slate-800">{formatMark(act.cwMarks)}</span>
                      </span>
                    )}
                  </div>

                  {act.comment && (
                    <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-1 italic font-sans">
                      "{act.comment}"
                    </p>
                  )}
                </div>
                
                <div className="self-center p-1 bg-slate-100 group-hover:bg-indigo-50 text-slate-400 group-hover:text-indigo-600 rounded-lg transition-colors">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </motion.button>
            );
          })
        ) : (
          <div className="col-span-2 py-10 text-center text-slate-400 space-y-1">
            <Sparkles className="w-6 h-6 text-indigo-300 mx-auto" />
            <p className="text-xs font-semibold">No daily progress logs entered yet</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
