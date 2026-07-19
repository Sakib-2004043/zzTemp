import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { X, User, BookOpen, GraduationCap, Phone, MapPin, Hash, Layers, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface StudentFormProps {
  student?: Student; // If provided, we are editing
  onSave: (student: Student, originalSid?: string) => void;
  onCancel: () => void;
  existingSids?: string[];
}

export default function StudentForm({ student, onSave, onCancel, existingSids }: StudentFormProps) {
  const [sid, setSid] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [hscBatch, setHscBatch] = useState('');
  const [subject, setSubject] = useState('');
  const [group, setGroup] = useState('');
  const [mobile, setMobile] = useState('');
  const [guardiansPhone, setGuardiansPhone] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (student) {
      setSid(student.sid);
      setName(student.name);
      setCollege(student.college || '');
      setHscBatch(student.hscBatch || '');
      setSubject(student.subject || '');
      setGroup(student.group || '');
      setMobile(student.mobile || '');
      setGuardiansPhone(student.guardiansPhone || '');
      setAddress(student.address || '');
    } else {
      setSid('');
      setName('');
      setCollege('');
      setHscBatch('');
      setSubject('');
      setGroup('');
      setMobile('');
      setGuardiansPhone('');
      setAddress('');
    }
  }, [student]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple Validation
    const newErrors: Record<string, string> = {};
    if (!sid.trim()) {
      newErrors.sid = 'Student ID (SID) is required';
    } else {
      const normalizedSid = sid.trim().toLowerCase();
      const originalSidNormalized = student?.sid.trim().toLowerCase();
      if (existingSids) {
        const isDuplicate = existingSids.some(existing => {
          const normEx = existing.trim().toLowerCase();
          if (student && normEx === originalSidNormalized) {
            return false; // exclude current student's original SID
          }
          return normEx === normalizedSid;
        });
        if (isDuplicate) {
          newErrors.sid = 'This Student ID (SID) is already assigned to another student.';
        }
      }
    }

    if (!name.trim()) newErrors.name = 'Student Name is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      sid: sid.trim(),
      name: name.trim(),
      college: college.trim(),
      hscBatch: hscBatch.trim(),
      subject: subject.trim(),
      group: group.trim(),
      mobile: mobile.trim(),
      guardiansPhone: guardiansPhone.trim(),
      address: address.trim(),
    }, student?.sid);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 15 }}
      className="bg-white rounded-3xl border border-slate-100 shadow-[0_12px_40px_rgba(0,0,0,0.02)] overflow-hidden" 
      id="student-form-component"
    >
      {/* Header */}
      <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="font-display font-bold text-slate-900 text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            {student ? 'Edit Student Details' : 'Add New Student'}
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            {student ? `Updating records for SID: ${student.sid}` : 'Set up a new student profile. All fields can be entered manually.'}
          </p>
        </div>
        <button 
          onClick={onCancel}
          className="p-2 hover:bg-slate-200/80 text-slate-400 hover:text-slate-650 rounded-xl transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Student SID */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-indigo-500" />
              Student ID (SID) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={sid}
              onChange={(e) => {
                setSid(e.target.value);
                if (errors.sid) setErrors(prev => ({ ...prev, sid: '' }));
              }}
              placeholder="e.g. S101, S102"
              className={`w-full px-4 py-2.5 text-xs bg-slate-50 border rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all ${errors.sid ? 'border-rose-300 focus:ring-rose-100 bg-rose-50/10' : 'border-slate-200'}`}
            />
            {errors.sid && <p className="text-[11px] text-rose-500 font-medium">{errors.sid}</p>}
          </div>

          {/* Student Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <User className="w-4 h-4 text-indigo-500" />
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
              }}
              placeholder="e.g. Sakib Ahmed"
              className={`w-full px-4 py-2.5 text-xs bg-slate-50 border rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all ${
                errors.name ? 'border-rose-300 focus:ring-rose-100 bg-rose-50/10' : 'border-slate-200'
              }`}
            />
            {errors.name && <p className="text-[11px] text-rose-500 font-medium">{errors.name}</p>}
          </div>

          {/* College */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-indigo-500" />
              College Name
            </label>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. Notre Dame College"
              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all"
            />
          </div>

          {/* HSC Batch */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-indigo-500" />
              HSC Batch
            </label>
            <input
              type="text"
              value={hscBatch}
              onChange={(e) => setHscBatch(e.target.value)}
              placeholder="e.g. HSC 2026"
              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all"
            />
          </div>

          {/* Subject */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              Tuitioned Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Physics & Higher Math"
              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all"
            />
          </div>

          {/* Group */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-500" />
              Academic Group / Stream
            </label>
            <input
              type="text"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="e.g. Science"
              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all"
            />
          </div>

          {/* Mobile */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-indigo-500" />
              Mobile Number
            </label>
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="e.g. 01712345678"
              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all"
            />
          </div>

          {/* Guardians Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-indigo-500" />
              Guardians Phone Number
            </label>
            <input
              type="text"
              value={guardiansPhone}
              onChange={(e) => setGuardiansPhone(e.target.value)}
              placeholder="e.g. 01812345678"
              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all"
            />
          </div>

          {/* Address */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-indigo-500" />
              Home Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Dhanmondi, Dhaka"
              rows={2}
              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-4 focus:ring-indigo-100/80 focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-150 active:bg-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Cancel
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition-all shadow-3xs hover:shadow-sm cursor-pointer"
          >
            {student ? 'Save Profile' : 'Add Student'}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}
