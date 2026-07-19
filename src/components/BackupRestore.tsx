import React, { useState, useRef } from 'react';
import { 
  Download, Upload, CheckCircle2, AlertTriangle, ShieldCheck, 
  FileJson, Clock, RefreshCw, Layers, Database, ArrowRight
} from 'lucide-react';

interface BackupRestoreProps {
  onBackup: () => Promise<void>;
  onRestore: (jsonData: any) => Promise<{ success: boolean; message: string }>;
  loadingData: boolean;
  studentsCount: number;
  activitiesCount: number;
  examsCount: number;
  paymentsCount: number;
}

export default function BackupRestore({
  onBackup,
  onRestore,
  loadingData,
  studentsCount,
  activitiesCount,
  examsCount,
  paymentsCount
}: BackupRestoreProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [restoring, setRestoring] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (file.type !== "application/json" && !file.name.endsWith('.json')) {
      setParseError("Please select a valid .json backup file.");
      setSelectedFile(null);
      setParsedData(null);
      return;
    }

    setSelectedFile(file);
    setParseError(null);
    setRestoreStatus(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const json = JSON.parse(text);
        
        // Basic validation of the backup format
        if (!json || typeof json !== 'object') {
          throw new Error("Invalid JSON format. Backup should be an object.");
        }
        if (!Array.isArray(json.students)) {
          throw new Error("Missing 'students' array in backup file. This field is required.");
        }

        setParsedData(json);
      } catch (err: any) {
        setParseError(`JSON Parse Error: ${err.message}`);
        setParsedData(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleRestoreClick = async () => {
    if (!parsedData) return;
    
    const confirmMessage = "⚠️ WARNING: Restoring this backup will overwrite ALL current student profiles, lesson trackings, exams, and payment logs in the system. This cannot be undone. Are you sure you want to proceed?";
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setRestoring(true);
    setRestoreStatus(null);
    try {
      const response = await onRestore(parsedData);
      if (response.success) {
        setRestoreStatus({
          type: 'success',
          message: response.message || "All records have been successfully restored!"
        });
        // Clear file input
        setSelectedFile(null);
        setParsedData(null);
      } else {
        setRestoreStatus({
          type: 'error',
          message: response.message || "Failed to restore data."
        });
      }
    } catch (err: any) {
      setRestoreStatus({
        type: 'error',
        message: err.message || "An unexpected error occurred during restoration."
      });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full animate-fadeIn" id="backup-restore-portability-view">
      
      {/* Title block */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-3xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">Data Portability & Local Backups</h2>
            <p className="text-xs text-slate-500 font-medium">Download complete database exports locally as JSON, or restore older system states instantly.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Panel 1: Create Backup */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-2xs flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Download className="w-4 h-4" />
              </span>
              <h3 className="font-display font-bold text-slate-800 text-sm">Download Local Backup File</h3>
            </div>
            
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              Keep offline copies of your student ledger. Backups capture all current student profiles, lesson tracking details, examination logs, and financial records in standard lightweight JSON format.
            </p>

            {/* Snapshot metrics */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100/50 space-y-3.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Current Ledger Snapshot</span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-100">
                  <span className="text-slate-500">Students:</span>
                  <span className="font-bold text-slate-800">{studentsCount}</span>
                </div>
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-100">
                  <span className="text-slate-500">Lessons:</span>
                  <span className="font-bold text-slate-800">{activitiesCount}</span>
                </div>
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-100">
                  <span className="text-slate-500">Exams Log:</span>
                  <span className="font-bold text-slate-800">{examsCount}</span>
                </div>
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-100">
                  <span className="text-slate-500">Payments:</span>
                  <span className="font-bold text-slate-800">{paymentsCount}</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={onBackup}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-3xs cursor-pointer hover:shadow-sm"
          >
            <Download className="w-4 h-4" />
            Generate & Download JSON Backup
          </button>
        </div>

        {/* Panel 2: Restore Backup */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-2xs flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                <Upload className="w-4 h-4" />
              </span>
              <h3 className="font-display font-bold text-slate-800 text-sm">Upload & Restore JSON Backup</h3>
            </div>
            
            <p className="text-xs text-slate-500 leading-relaxed">
              Restore the entire student database using a previously exported <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-rose-600">.json</code> file. Drag and drop the file below to verify.
            </p>

            {/* Drag & Drop Zone */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                dragActive 
                  ? 'border-indigo-500 bg-indigo-50/40' 
                  : selectedFile 
                    ? 'border-emerald-500 bg-emerald-50/20' 
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleChange}
                className="hidden"
              />
              
              <div className="space-y-2">
                <div className="mx-auto w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                  {selectedFile ? (
                    <FileJson className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>
                <div className="text-xs text-slate-600 font-medium">
                  {selectedFile ? (
                    <span className="text-emerald-700 font-bold block truncate max-w-xs mx-auto">
                      {selectedFile.name}
                    </span>
                  ) : (
                    <span>Drag & drop backup file or <span className="text-indigo-600 underline">browse</span></span>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 block font-semibold">JSON Backups only</span>
              </div>
            </div>

            {/* Live Data Summary of selected file */}
            {parsedData && (
              <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-100/60 space-y-2 animate-fadeIn">
                <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Backup File Verified Successfully!</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-emerald-700 font-medium font-mono pl-5">
                  <div>• {parsedData.students?.length || 0} Students</div>
                  <div>• {parsedData.activities?.length || 0} Lessons</div>
                  <div>• {parsedData.exams?.length || 0} Exam records</div>
                  <div>• {parsedData.payments?.length || 0} Payment Logs</div>
                </div>
              </div>
            )}

            {/* Error messaging */}
            {parseError && (
              <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-rose-700 text-xs font-medium flex items-start gap-2.5 animate-fadeIn">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold block">Invalid Backup File:</span>
                  <span className="text-rose-600 font-normal leading-relaxed">{parseError}</span>
                </div>
              </div>
            )}

            {/* Restore server outcomes */}
            {restoreStatus && (
              <div className={`p-4 rounded-xl border text-xs font-medium flex items-start gap-2.5 animate-fadeIn ${
                restoreStatus.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-850' 
                  : 'bg-rose-50 border-rose-100 text-rose-850'
              }`}>
                {restoreStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <span className="font-bold block">
                    {restoreStatus.type === 'success' ? 'Restoration Succeeded' : 'Restoration Failed'}
                  </span>
                  <span className="font-normal leading-relaxed">{restoreStatus.message}</span>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleRestoreClick}
            disabled={!parsedData || restoring}
            className="w-full py-3 disabled:opacity-40 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-3xs cursor-pointer"
          >
            {restoring ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Restoring Ledger...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Over-write & Restore Database
              </>
            )}
          </button>
        </div>

      </div>

      {/* Database safety recommendations card */}
      <div className="bg-indigo-50/40 p-5 rounded-2xl border border-indigo-100/50 space-y-3 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider">Best Practices for Private Tutors</h4>
          <p className="text-xs text-indigo-800 leading-relaxed font-medium">
            Always download a fresh backup prior to conducting major raw SQL database transactions or student profile changes. JSON backups can be imported back into your central database at any time to recover full data consistency.
          </p>
        </div>
      </div>

    </div>
  );
}
