import React, { useState, useEffect } from 'react';
import { Student, Payment } from '../types';
import { generatePaymentId } from '../utils/id';
import { 
  X, Plus, Banknote, Edit, Trash2 
} from 'lucide-react';

interface PaymentsLedgerProps {
  student: Student;
  payments: Payment[];
  onAddPayment: (payment: Payment) => void;
  onDeletePayment: (pid: string) => void;
  onUpdatePayment: (payment: Payment) => void;
}

export default function PaymentsLedger({
  student,
  payments,
  onAddPayment,
  onDeletePayment,
  onUpdatePayment,
}: PaymentsLedgerProps) {
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentDate, setPaymentDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [paymentAmount, setPaymentAmount] = useState('2000');
  const [paymentMonthVal, setPaymentMonthVal] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  });
  const [paymentComment, setPaymentComment] = useState('');
  const [paymentFormError, setPaymentFormError] = useState('');
  const [editingPaymentPid, setEditingPaymentPid] = useState<string | undefined>(undefined);
  const [tempPid, setTempPid] = useState(() => generatePaymentId());

  const resetPaymentForm = () => {
    setPaymentAmount('2000');
    setPaymentComment('');
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    setPaymentDate(today.toISOString().split('T')[0]);
    setPaymentMonthVal(`${year}-${month}`);
    setEditingPaymentPid(undefined);
    setPaymentFormError('');
    setShowPaymentForm(false);
  };

  const togglePaymentForm = () => {
    if (showPaymentForm) {
      resetPaymentForm();
    } else {
      setTempPid(generatePaymentId());
      setEditingPaymentPid(undefined);
      setShowPaymentForm(true);
    }
  };

  // Reset states when student.sid changes
  useEffect(() => {
    resetPaymentForm();
  }, [student.sid]);

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentAmount || isNaN(Number(paymentAmount)) || Number(paymentAmount) <= 0) {
      setPaymentFormError('Amount must be a positive number in Taka.');
      return;
    }
    if (!paymentMonthVal) {
      setPaymentFormError('Payment month is required.');
      return;
    }

    const finalPayment: Payment = {
      pid: tempPid,
      studentSid: student.sid,
      date: paymentDate,
      amount: Math.round(Number(paymentAmount)),
      paymentMonth: paymentMonthVal,
      comment: paymentComment.trim() || undefined,
    };

    if (editingPaymentPid) {
      onUpdatePayment(finalPayment);
    } else {
      onAddPayment(finalPayment);
    }

    resetPaymentForm();
  };

  const startEditPayment = (pay: Payment) => {
    setEditingPaymentPid(pay.pid);
    setTempPid(pay.pid);
    setPaymentDate(pay.date);
    setPaymentAmount(String(pay.amount));
    setPaymentMonthVal(pay.paymentMonth);
    setPaymentComment(pay.comment || '');
    setShowPaymentForm(true);
    setPaymentFormError('');
  };

  // Filter and sort payments
  const studentPayments = payments
    .filter(p => p.studentSid === student.sid)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Helper to format months nicely, e.g., "2026-07" -> "July 2026"
  const formatMonthName = (monthStr: string) => {
    if (!monthStr || monthStr.length < 7) return monthStr;
    const [year, month] = monthStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-2xs space-y-6 animate-fadeIn" id="payments-ledger-panel">
      {/* Payments Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-slate-800 text-base">Monthly Payments & Tuition Ledger</h3>
          <p className="text-xs text-slate-500">Track and log student tuition fee payments in BDT (৳)</p>
        </div>

        <button
          onClick={togglePaymentForm}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-all cursor-pointer shadow-3xs"
        >
          {showPaymentForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {showPaymentForm ? (editingPaymentPid ? 'Cancel Editing' : 'Close Form') : 'Log New Payment'}
        </button>
      </div>

      {/* Payment Log Form */}
      {showPaymentForm && (
        <form onSubmit={handlePaymentSubmit} className="p-5 bg-slate-50 rounded-xl border border-slate-100 space-y-4 animate-slideDown">
          <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
            {editingPaymentPid ? `Edit Payment Record (${editingPaymentPid})` : 'Log Monthly Tuition Payment'}
          </h4>
          
          {paymentFormError && (
            <div className="p-2.5 bg-rose-50 text-rose-700 text-xs rounded-lg font-medium">{paymentFormError}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Payment ID (PID) - NOT EDITABLE */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                Payment ID (PID) <span className="text-[9px] text-slate-400 font-normal">(Auto-generated)</span>
              </label>
              <input
                type="text"
                value={tempPid}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-500 cursor-not-allowed focus:outline-hidden"
              />
            </div>

            {/* Student ID (SID) - NOT EDITABLE */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                Student ID (SID) <span className="text-[9px] text-slate-400 font-normal">(Non-editable)</span>
              </label>
              <input
                type="text"
                value={student.sid}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-500 cursor-not-allowed focus:outline-hidden"
              />
            </div>

            {/* Payment Date Picker */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Payment Date</label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>

            {/* Amount Input (৳) */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Amount (BDT ৳)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">৳</span>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="e.g. 2000"
                  className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Payment of which Month Picker */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Payment Month</label>
              <input
                type="month"
                value={paymentMonthVal}
                onChange={(e) => setPaymentMonthVal(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>

            {/* Comments / Description */}
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Remarks / Notes</label>
              <input
                type="text"
                value={paymentComment}
                onChange={(e) => setPaymentComment(e.target.value)}
                placeholder="e.g. Paid via Bkash / Cash, tuition for whole month"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={resetPaymentForm}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-all shadow-3xs"
            >
              {editingPaymentPid ? 'Update Payment' : 'Record Payment'}
            </button>
          </div>
        </form>
      )}

      {/* Payment History List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Payment Transaction Logs</h4>
          <span className="text-[10px] font-mono text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded-md">
            Total: ৳ {studentPayments.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} BDT
          </span>
        </div>

        {studentPayments.length > 0 ? (
          <div className="flex flex-col gap-3.5">
            {studentPayments.map((pay) => (
              <div 
                key={pay.pid} 
                className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-3xs hover:shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between gap-4 relative group animate-fadeIn"
              >
                <div className="space-y-3">
                  {/* Top row: Icon & Metadata and Amount */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0 mt-0.5">
                        <Banknote className="w-4 h-4" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <span className="text-[9px] font-mono font-black text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 block w-max uppercase tracking-wider">
                          {pay.pid}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 block font-sans">
                          Paid: {pay.date}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Amount Paid</p>
                      <p className="font-black text-slate-800 font-mono text-sm">
                        ৳ {pay.amount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Billing Month Info */}
                  <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-xs font-sans">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Billing Month</span>
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-extrabold border border-indigo-100">
                      {formatMonthName(pay.paymentMonth)}
                    </span>
                  </div>

                  {/* Remarks / Comment */}
                  {pay.comment ? (
                    <p className="text-xs text-slate-600 font-medium italic bg-slate-50/50 p-2.5 rounded-lg border border-dashed border-slate-200 leading-relaxed break-words">
                      "{pay.comment}"
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 italic">No notes or comments added.</p>
                  )}
                </div>

                {/* Action Buttons Container */}
                <div className="flex justify-end pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-1 bg-slate-50/80 px-1.5 py-1 rounded-lg border border-slate-100/50 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => startEditPayment(pay)}
                      className="text-slate-400 hover:text-indigo-600 p-1 hover:bg-white hover:shadow-3xs rounded-md transition-all cursor-pointer"
                      title="Edit payment"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete payment transaction ${pay.pid} of ৳ ${pay.amount}?`)) {
                          onDeletePayment(pay.pid);
                        }
                      }}
                      className="text-slate-400 hover:text-rose-500 p-1 hover:bg-white hover:shadow-3xs rounded-md transition-all cursor-pointer"
                      title="Delete payment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl space-y-2">
            <div className="p-3 bg-slate-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-slate-300">
              <Banknote className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium">No payment history logged</p>
            <p className="text-xs">No transactions recorded yet. Click "Log New Payment" to save tuition payments.</p>
          </div>
        )}
      </div>
    </div>
  );
}
