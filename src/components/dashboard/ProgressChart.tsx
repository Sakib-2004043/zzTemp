import React from 'react';
import { Activity } from '../../types';
import { BarChart3, Zap, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface ProgressChartProps {
  activities: Activity[];
  totalActivitiesCount: number;
}

export default function ProgressChart({
  activities,
  totalActivitiesCount,
}: ProgressChartProps) {
  
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  // Generate data coordinates for an elegant custom SVG area chart of Lesson activities over the last 6 months
  const getChronologicalActivityChartData = () => {
    const monthlyCounts: { [key: string]: number } = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyCounts[key] = 0;
    }

    // Accumulate
    activities.forEach(act => {
      const key = act.date.substring(0, 7);
      if (monthlyCounts[key] !== undefined) {
        monthlyCounts[key]++;
      }
    });

    const entries = Object.entries(monthlyCounts).sort();
    const maxValue = Math.max(...entries.map(([, count]) => count), 6);

    // Build SVG path coordinates
    const width = 500;
    const height = 150;
    const padding = 25;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const points = entries.map(([key, count], index) => {
      const x = padding + (index / (entries.length - 1)) * chartWidth;
      const y = padding + chartHeight - (count / maxValue) * chartHeight;
      const [, mNum] = key.split('-');
      const label = months[parseInt(mNum, 10) - 1];
      return { x, y, label, count };
    });

    // Generate path descriptions
    let linePath = '';
    let areaPath = '';
    if (points.length > 0) {
      linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
      areaPath = `${linePath} L ${points[points.length - 1].x} ${padding + chartHeight} L ${points[0].x} ${padding + chartHeight} Z`;
    }

    return { points, linePath, areaPath, maxValue, padding, chartHeight, chartWidth, height, width };
  };

  const chart = getChronologicalActivityChartData();

  return (
    <motion.div 
      variants={itemVariants}
      className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-display font-bold text-slate-900 text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            Lesson Progress History
          </h4>
          <p className="text-xs text-slate-500">Timeline of tutoring sessions conducted monthly</p>
        </div>
        <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-500 font-mono">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          6-Month Trend
        </div>
      </div>

      {/* SVG Animated Chart */}
      <div className="relative w-full overflow-hidden bg-slate-50/50 p-4 rounded-2xl border border-slate-100/60 mt-4 flex justify-center items-center">
        {activities.length > 0 ? (
          <div className="w-full max-w-[500px]">
            <svg 
              viewBox={`0 0 ${chart.width} ${chart.height}`} 
              className="w-full h-auto overflow-visible"
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
                <filter id="shadowFilter" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#6366f1" floodOpacity="0.15" />
                </filter>
              </defs>

              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                const y = chart.padding + ratio * (chart.chartHeight);
                return (
                  <line 
                    key={index} 
                    x1={chart.padding} 
                    y1={y} 
                    x2={chart.width - chart.padding} 
                    y2={y} 
                    stroke="#e2e8f0" 
                    strokeWidth="1" 
                    strokeDasharray="4 4" 
                  />
                );
              })}

              {/* Shaded Area Path */}
              {chart.areaPath && (
                <path 
                  d={chart.areaPath} 
                  fill="url(#chartGradient)" 
                />
              )}

              {/* Main Line Path */}
              {chart.linePath && (
                <path 
                  d={chart.linePath} 
                  fill="none" 
                  stroke="#6366f1" 
                  strokeWidth="3.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  filter="url(#shadowFilter)"
                />
              )}

              {/* Points circles and tooltip triggers */}
              {chart.points.map((pt, idx) => (
                <g key={idx} className="group cursor-pointer">
                  <circle 
                    cx={pt.x} 
                    cy={pt.y} 
                    r="6" 
                    fill="#ffffff" 
                    stroke="#6366f1" 
                    strokeWidth="3" 
                    className="transition-all duration-300 group-hover:r-8 group-hover:stroke-indigo-700"
                  />
                  {/* Label values above dots */}
                  <text 
                    x={pt.x} 
                    y={pt.y - 12} 
                    textAnchor="middle" 
                    className="text-[9px] font-bold fill-indigo-600 opacity-0 group-hover:opacity-100 transition-all duration-200 font-mono"
                  >
                    {pt.count} logs
                  </text>
                  {/* X Axis labels */}
                  <text 
                    x={pt.x} 
                    y={chart.height - 5} 
                    textAnchor="middle" 
                    className="text-[9px] font-bold fill-slate-400 uppercase font-sans"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        ) : (
          <div className="py-14 text-center text-slate-400 space-y-1.5">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold">No timeline statistics available</p>
            <p className="text-[10px]">Add study session activities to generate visual charts.</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 block" />
          Monthly conducting count
        </span>
        <span>Total Conducting: {totalActivitiesCount} times</span>
      </div>

    </motion.div>
  );
}
