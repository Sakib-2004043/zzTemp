import React, { useState, useMemo } from 'react';
import { Student, Payment } from '../types';
import { 
  Banknote, Calendar, Users, TrendingUp, DollarSign, Search, 
  ArrowUpDown, Filter, Landmark, Receipt, FileText
} from 'lucide-react';

interface GlobalPaymentListProps {
  payments: Payment[];
  students: Student[];
  onSelectStudent: (sid: string) => void;
}

export default function GlobalPaymentList({ payments, students, onSelectStudent }: GlobalPaymentListProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentSid, setSelectedStudentSid] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Helper mapping: SID -> Student Object
  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach(s => map.set(s.sid, s));
    return map;
  }, [students]);

  // Unique list of billing months (Y-M format)
  const billingMonths = useMemo(() => {
    const months = payments.map(p => p.paymentMonth);
    return Array.from(new Set(months)).sort().reverse();
  }, [payments]);

  // Toggle sorting helper
  const handleSort = (field: 'date' | 'name' | 'amount') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Filtered and sorted payments list
  const filteredPayments = useMemo(() => {
    return payments
      .filter(p => {
        const student = studentMap.get(p.studentSid);
        const name = student ? student.name.toLowerCase() : '';
        const sid = p.studentSid.toLowerCase();
        const comment = (p.comment || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        const matchesSearch = 
          name.includes(search) || 
          sid.includes(search) || 
          comment.includes(search) || 
          p.date.includes(search) ||
          p.paymentMonth.includes(search);

        const matchesStudent = selectedStudentSid === 'ALL' || p.studentSid === selectedStudentSid;
        const matchesMonth = selectedMonth === 'ALL' || p.paymentMonth === selectedMonth;

        return matchesSearch && matchesStudent && matchesMonth;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'date') {
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'name') {
          const nameA = studentMap.get(a.studentSid)?.name || '';
          const nameB = studentMap.get(b.studentSid)?.name || '';
          comparison = nameA.localeCompare(nameB);
        } else if (sortBy === 'amount') {
          comparison = a.amount - b.amount;
        }

        if (comparison === 0) {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [payments, studentMap, searchTerm, selectedStudentSid, selectedMonth, sortBy, sortOrder]);

  // Compute aggregate billing stats
  const stats = useMemo(() => {
    const totalCollected = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
    const count = filteredPayments.length;
    const averagePayment = count > 0 ? Math.round(totalCollected / count) : 0;

    return {
      totalCollected,
      count,
      averagePayment
    };
  }, [filteredPayments]);

  // Formatter for month name string (e.g., "2026-07" -> "July 2026")
  const formatMonthName = (monthStr: string) => {
    if (!monthStr || monthStr.length < 7) return monthStr;
    const [year, month] = monthStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6" id="global-payments-dashboard">
      {/* Top Banner & Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Unified Payments Ledger</h2>
          <p className="text-xs text-slate-500 font-medium">Complete record of tuition fees collected, monthly bill logs, and tuition invoices across all students.</p>
        </div>
        <div className="text-xs text-slate-400 bg-slate-100 font-bold px-3 py-1.5 rounded-xl font-mono">
          Logs Found: {filteredPayments.length}
        </div>
      </div>

      {/* Stats Widget Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Total Tuition Collected</span>
            <h3 className="text-2xl font-display font-black text-emerald-400 mt-1">৳ {stats.totalCollected.toLocaleString()} BDT</h3>
            <p className="text-[10px] text-slate-300 mt-1">Sum of filtered collections</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Banknote className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Transaction Count</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">{stats.count} Receipts</h3>
            <p className="text-[10px] text-slate-500 mt-1">Logged tuition payments</p>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Average Paid Fees</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">৳ {stats.averagePayment.toLocaleString()} BDT</h3>
            <p className="text-[10px] text-slate-500 mt-1">Mean amount per transaction</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Landmark className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and controls toolbar */}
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
              placeholder="Search comments, dates, or months..."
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

          {/* Payment Month Filter dropdown */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All Billing Months</option>
              {billingMonths.map(m => (
                <option key={m} value={m}>{formatMonthName(m)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Payments Ledger Table */}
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
                    Receipt Date {sortBy === 'date' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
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
                <th className="px-6 py-4 font-semibold font-display">Paid Monthly Cycle</th>
                <th 
                  onClick={() => handleSort('amount')}
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 hover:text-slate-700 transition-all font-semibold font-display text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Amount Collected {sortBy === 'amount' && <ArrowUpDown className="w-3 h-3 text-indigo-500" />}
                  </div>
                </th>
                <th className="px-6 py-4 font-semibold font-display">Reference & Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredPayments.length > 0 ? (
                filteredPayments.map((p) => {
                  const student = studentMap.get(p.studentSid);
                  
                  return (
                    <tr key={p.pid} className="hover:bg-slate-50/50 transition-all">
                      {/* Payment Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-500 font-mono">
                        {p.date}
                      </td>

                      {/* Student Name */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => onSelectStudent(p.studentSid)}
                          className="text-left hover:text-indigo-600 focus:outline-hidden cursor-pointer"
                        >
                          <div className="font-bold text-slate-800">{student?.name || 'Unknown Student'}</div>
                          <div className="text-[10px] font-bold text-slate-400 font-mono mt-0.5">{p.studentSid}</div>
                        </button>
                      </td>

                      {/* Student Batch */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs font-bold text-slate-600">{student?.hscBatch || 'N/A'}</span>
                      </td>

                      {/* Monthly cycle */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold text-[11px] rounded-lg border border-slate-200">
                          {formatMonthName(p.paymentMonth)}
                        </span>
                      </td>

                      {/* Amount BDT */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-black text-emerald-600 font-display">
                        ৳ {p.amount.toLocaleString()} BDT
                      </td>

                      {/* Comments */}
                      <td className="px-6 py-4">
                        <div className="text-xs text-slate-500 max-w-[240px] truncate" title={p.comment || ''}>
                          {p.comment ? (
                            <span className="font-medium text-slate-700">{p.comment}</span>
                          ) : (
                            <span className="text-slate-300 italic">No reference comment recorded</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Receipt className="w-8 h-8 text-slate-300" />
                      <p className="text-sm text-slate-600 font-bold">No payment logs found matching criteria</p>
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
