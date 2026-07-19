import React from 'react';
import { Student, Activity, Exam, Payment } from '../types';
import { motion } from 'motion/react';
import PremiumMetrics from './dashboard/PremiumMetrics';
import FinancialCockpit from './dashboard/FinancialCockpit';
import ProgressChart from './dashboard/ProgressChart';
import BatchSegments from './dashboard/BatchSegments';
import RecentTuitionLogs from './dashboard/RecentTuitionLogs';

interface StatsDashboardProps {
  students: Student[];
  activities: Activity[];
  exams: Exam[];
  payments: Payment[];
  onSelectStudent: (sid: string) => void;
}

export default function StatsDashboard({ 
  students, 
  activities, 
  exams, 
  payments, 
  onSelectStudent 
}: StatsDashboardProps) {
  
  // Total activities
  const totalActivitiesCount = activities.length;
  
  // Presence calculation
  const presentCount = activities.filter(a => a.status === 'Present').length;
  const attendanceRate = activities.length > 0
    ? Math.round((presentCount / activities.length) * 100)
    : 0;

  // Average marks
  const hwActivities = activities.filter(a => a.hwMarks !== undefined && a.hwMarks !== null);
  const averageHwMarks = hwActivities.length > 0
    ? Math.round((hwActivities.reduce((sum, a) => sum + (a.hwMarks || 0), 0) / hwActivities.length) * 100) / 100
    : 0;

  const cwActivities = activities.filter(a => a.cwMarks !== undefined && a.cwMarks !== null);
  const averageCwMarks = cwActivities.length > 0
    ? Math.round((cwActivities.reduce((sum, a) => sum + (a.cwMarks || 0), 0) / cwActivities.length) * 100) / 100
    : 0;

  // HSC Batches & Subjects
  const uniqueBatches = Array.from(new Set(students.map(s => s.hscBatch).filter(Boolean)));
  const uniqueSubjects = Array.from(new Set(students.map(s => s.subject).filter(Boolean)));

  // Outstanding tuition fee estimate (৳2,000 / month per active month)
  let totalDues = 0;
  students.forEach(st => {
    const stActs = activities.filter(a => a.studentSid === st.sid);
    const stPays = payments.filter(p => p.studentSid === st.sid);
    const attendedMonths = Array.from(new Set(stActs.map(a => a.date.substring(0, 7))));
    const paidMonths = stPays.map(p => p.paymentMonth);
    const unpaidCount = attendedMonths.filter(m => !paidMonths.includes(m)).length;
    totalDues += unpaidCount * 2000;
  });

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  // Sorting recent logs
  const recentActivities = [...activities]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Animation constants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6" 
      id="stats-dashboard-premium"
    >
      {/* 4 Premium Metric Highlight Grid */}
      <PremiumMetrics 
        students={students}
        activities={activities}
        attendanceRate={attendanceRate}
        presentCount={presentCount}
        totalActivitiesCount={totalActivitiesCount}
        averageHwMarks={averageHwMarks}
        averageCwMarks={averageCwMarks}
        uniqueBatches={uniqueBatches}
      />

      {/* Financial Comparison & Balance Cockpit */}
      <FinancialCockpit 
        totalCollected={totalCollected}
        totalDues={totalDues}
        paymentsCount={payments.length}
        examsCount={exams.length}
      />

      {/* Core Graphical Rows - SVG Area Chronology & Distribution Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Beautiful Graphical Area Chart */}
        <ProgressChart 
          activities={activities}
          totalActivitiesCount={totalActivitiesCount}
        />

        {/* Right: Batch Distribution & Stream Stats Bento */}
        <BatchSegments 
          students={students}
          uniqueBatches={uniqueBatches}
          uniqueSubjects={uniqueSubjects}
        />
      </div>

      {/* Staggered Recent Progress logs listing */}
      <RecentTuitionLogs 
        students={students}
        recentActivities={recentActivities}
        onSelectStudent={onSelectStudent}
      />
    </motion.div>
  );
}
