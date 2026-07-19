import React from 'react';
import { Student, Activity } from '../../types';
import { Users, CheckSquare, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface PremiumMetricsProps {
  students: Student[];
  activities: Activity[];
  attendanceRate: number;
  presentCount: number;
  totalActivitiesCount: number;
  averageHwMarks: number;
  averageCwMarks: number;
  uniqueBatches: string[];
}

export default function PremiumMetrics({
  students,
  activities,
  attendanceRate,
  presentCount,
  totalActivitiesCount,
  averageHwMarks,
  averageCwMarks,
  uniqueBatches,
}: PremiumMetricsProps) {
  
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Metric 1: Total Students */}
      <motion.div 
        variants={itemVariants}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_12px_30px_rgba(99,102,241,0.06)] transition-all duration-300 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/40 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-indigo-100/50 transition-all duration-500" />
        <div className="flex items-start justify-between relative z-10">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Active Roster</span>
            <h3 className="text-3xl font-display font-bold text-slate-900 tracking-tight">{students.length}</h3>
            <p className="text-xs font-medium text-indigo-600 flex items-center gap-1 mt-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Students Tracked
            </p>
          </div>
          <div className="p-3 bg-indigo-50/70 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all duration-350">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </motion.div>

      {/* Metric 2: Attendance Rate (Circular SVG gauge) */}
      <motion.div 
        variants={itemVariants}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_12px_30px_rgba(16,185,129,0.06)] transition-all duration-300 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/40 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-emerald-100/50 transition-all duration-500" />
        <div className="flex items-start justify-between relative z-10">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Attendance Rate</span>
            <h3 className="text-3xl font-display font-bold text-slate-900 tracking-tight">{attendanceRate}%</h3>
            <p className="text-xs font-semibold text-slate-500 mt-1.5">
              <span className="text-emerald-600 font-bold">✓ {presentCount}</span> of {totalActivitiesCount} present
            </p>
          </div>
          
          {/* Minimal Circular Progress Gauge */}
          <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="24" cy="24" r="20" stroke="#f1f5f9" strokeWidth="4" fill="transparent" />
              <circle 
                cx="24" 
                cy="24" 
                r="20" 
                stroke="#10b981" 
                strokeWidth="4" 
                fill="transparent" 
                strokeDasharray={`${2 * Math.PI * 20}`}
                strokeDashoffset={`${2 * Math.PI * 20 * (1 - attendanceRate / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute text-[9px] font-bold text-emerald-700">{attendanceRate}%</div>
          </div>
        </div>
      </motion.div>

      {/* Metric 3: Academic Scores Average */}
      <motion.div 
        variants={itemVariants}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_12px_30px_rgba(245,158,11,0.06)] transition-all duration-300 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50/40 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-amber-100/50 transition-all duration-500" />
        <div className="flex items-start justify-between relative z-10">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Average Performance</span>
            <div className="flex items-baseline gap-1 mt-1">
              <h3 className="text-2xl font-display font-bold text-slate-900 tracking-tight">{averageHwMarks.toFixed(2)}</h3>
              <span className="text-slate-400 text-xs">HW</span>
              <span className="text-slate-300 mx-1">/</span>
              <h3 className="text-2xl font-display font-bold text-slate-900 tracking-tight">{averageCwMarks.toFixed(2)}</h3>
              <span className="text-slate-400 text-xs">CW</span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-1.5">
              Based on active lesson tasks
            </p>
          </div>
          <div className="p-3 bg-amber-50/70 text-amber-600 rounded-xl group-hover:bg-amber-500 group-hover:text-white transition-all duration-350">
            <CheckSquare className="w-5 h-5" />
          </div>
        </div>
      </motion.div>

      {/* Metric 4: Academic Stream details */}
      <motion.div 
        variants={itemVariants}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.06)] transition-all duration-300 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50/40 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-teal-100/50 transition-all duration-500" />
        <div className="flex items-start justify-between relative z-10">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">HSC Year Batches</span>
            <h3 className="text-3xl font-display font-bold text-slate-900 tracking-tight">{uniqueBatches.length}</h3>
            <p className="text-xs font-semibold text-teal-600 mt-1.5 truncate max-w-[150px]">
              {uniqueBatches.join(', ') || 'No batches registered'}
            </p>
          </div>
          <div className="p-3 bg-teal-50/70 text-teal-600 rounded-xl group-hover:bg-teal-500 group-hover:text-white transition-all duration-350">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
