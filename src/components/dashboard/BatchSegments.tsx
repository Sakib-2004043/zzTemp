import React from 'react';
import { Student } from '../../types';
import { GraduationCap, Users } from 'lucide-react';
import { motion } from 'motion/react';

interface BatchSegmentsProps {
  students: Student[];
  uniqueBatches: string[];
  uniqueSubjects: string[];
}

export default function BatchSegments({
  students,
  uniqueBatches,
  uniqueSubjects,
}: BatchSegmentsProps) {
  
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={itemVariants}
      className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-6"
    >
      <div>
        <h4 className="font-display font-bold text-slate-900 text-base flex items-center gap-2">
          <GraduationCap className="w-4.5 h-4.5 text-indigo-500" />
          Roster & Batch Segments
        </h4>
        <p className="text-xs text-slate-500">Student enrollment distribution by HSC year</p>
      </div>

      <div className="space-y-4 flex-grow my-2 justify-center flex flex-col">
        {uniqueBatches.length > 0 ? (
          uniqueBatches.map((batch, index) => {
            const count = students.filter(s => s.hscBatch === batch).length;
            const percent = students.length > 0 ? Math.round((count / students.length) * 100) : 0;
            
            // Color variations
            const colors = [
              'bg-indigo-500', 'bg-emerald-500', 'bg-teal-500', 'bg-amber-500', 'bg-rose-500'
            ];
            const activeColor = colors[index % colors.length];

            return (
              <div key={batch} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${activeColor}`} />
                    {batch}
                  </span>
                  <span className="font-mono text-slate-500 font-bold">
                    {count} {count === 1 ? 'student' : 'students'} ({percent}%)
                  </span>
                </div>
                {/* Glowing progress slider track */}
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={`h-full rounded-full ${activeColor}`} 
                  />
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-slate-400 space-y-1">
            <Users className="w-7 h-7 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold">No batch segments found</p>
          </div>
        )}
      </div>

      {/* Subjects tag block */}
      <div className="pt-4 border-t border-slate-100">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Syllabus Subjects</span>
        <div className="flex flex-wrap gap-1.5">
          {uniqueSubjects.length > 0 ? (
            uniqueSubjects.map((sub, idx) => (
              <span 
                key={idx}
                className="px-2.5 py-1 bg-slate-50 border border-slate-100 text-slate-600 rounded-lg text-[10px] font-semibold"
              >
                {sub}
              </span>
            ))
          ) : (
            <span className="text-[10px] text-slate-400 font-medium">No subjects recorded yet</span>
          )}
        </div>
      </div>

    </motion.div>
  );
}
