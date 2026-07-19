import React from 'react';
import { Banknote, TrendingUp, ClipboardList } from 'lucide-react';
import { motion } from 'motion/react';

interface FinancialCockpitProps {
  totalCollected: number;
  totalDues: number;
  paymentsCount: number;
  examsCount: number;
}

export default function FinancialCockpit({
  totalCollected,
  totalDues,
  paymentsCount,
  examsCount,
}: FinancialCockpitProps) {
  
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={itemVariants}
      className="grid grid-cols-1 md:grid-cols-3 gap-5"
    >
      {/* Tuition collected (Deep Indigo card) */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.05)] relative overflow-hidden group">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all duration-500" />
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Logged Revenue</span>
            <div className="space-y-1">
              <span className="text-3xl font-display font-black text-emerald-400">৳{totalCollected.toLocaleString()}</span>
              <span className="text-xs text-slate-400 block font-mono">BDT (Tuition Fees Paid)</span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium">
              From {paymentsCount} successful transactions
            </p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Banknote className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Estimated Outstanding Dues (Bright Glass border Card) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:border-rose-100 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-rose-50/40 rounded-full blur-2xl group-hover:bg-rose-100/50 transition-all duration-500" />
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Estimated Outstanding Dues</span>
            <div className="space-y-1">
              <span className="text-3xl font-display font-black text-rose-600">৳{totalDues.toLocaleString()}</span>
              <span className="text-xs text-slate-500 block font-mono">BDT (Unpaid Months)</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Calculated at ৳2,000/mo tuition rate
            </p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-500 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Aggregate Exam sessions count */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] relative overflow-hidden group">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-indigo-50/40 rounded-full blur-2xl group-hover:bg-indigo-100/40 transition-all duration-500" />
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Examinations Logged</span>
            <div className="space-y-1">
              <span className="text-3xl font-display font-bold text-slate-900">{examsCount}</span>
              <span className="text-xs text-slate-500 block">Exams registered</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Monitored batch performance
            </p>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <ClipboardList className="w-5 h-5" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
