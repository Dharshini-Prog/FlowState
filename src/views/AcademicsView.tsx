import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Calculator,
  Plus,
  Trash2,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  Lock,
  Unlock,
  Sparkles,
  Target,
  Award,
  X,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { AcademicSubject, ConvertedAssessmentEntry, Exam, Priority } from '../types';
import {
  calculateConvertedInternalMarks,
  calculateEightSemesterCGPA,
  calculateSemesterExamTargets,
  createDefaultConvertedAssessments,
  getGradeForMarks,
} from '../utils/academicCalculations';

export const AcademicsView: React.FC = () => {
  const {
    data,
    addSubject,
    updateSubject,
    deleteSubject,
    updateSemesterRecord,
    addExam,
    deleteExam,
    toggleExamFocusMode,
  } = useData();

  const boundaries = data.settings.academicSettings.gradeBoundaries;
  const semesterRecords = data.semesterRecords || [];

  // Active semester selected (1 to 8)
  const [selectedSemester, setSelectedSemester] = useState<number>(5);
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>('subj-501');

  // Add subject inline form
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subCredits, setSubCredits] = useState('4');
  const [subType, setSubType] = useState<'theory' | 'laboratory' | 'project' | 'elective'>('theory');

  // Semester completion inline form & unlock confirmation
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [gpaInput, setGpaInput] = useState('');
  const [creditsInput, setCreditsInput] = useState('');
  const [gpaError, setGpaError] = useState('');
  const [confirmUnlockSem, setConfirmUnlockSem] = useState<number | null>(null);

  // Add exam inline form
  const [showAddExam, setShowAddExam] = useState(false);
  const [examSubName, setExamSubName] = useState('');
  const [examSubCode, setExamSubCode] = useState('');
  const [examDate, setExamDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [examTime, setExamTime] = useState('09:30 AM - 12:30 PM');
  const [examLocation, setExamLocation] = useState('Main Exam Hall');
  const [examType, setExamType] = useState<'CIE 1' | 'CIE 2' | 'Model Exam' | 'End Semester' | 'Practical' | 'Quiz'>('CIE 2');
  const [examNotes, setExamNotes] = useState('');
  const [examPriority, setExamPriority] = useState<Priority>('High');

  // 8-Semester CGPA & Calendar Summary
  const eightSemSummary = useMemo(() => {
    return calculateEightSemesterCGPA(semesterRecords, data.subjects);
  }, [semesterRecords, data.subjects]);

  const currentSemInfo = eightSemSummary.semesters[selectedSemester - 1];
  const isSemesterLocked = currentSemInfo?.isCompleted || eightSemSummary.allEightCompleted;

  const currentSemesterSubjects = useMemo(() => {
    return data.subjects.filter((s) => s.semesterNumber === selectedSemester);
  }, [data.subjects, selectedSemester]);

  const handleSelectSemester = (sem: number) => {
    setSelectedSemester(sem);
    setShowCompleteForm(false);
    setGpaError('');
    setConfirmUnlockSem(null);
  };

  const handleToggleCompleteCheckbox = (checked: boolean) => {
    if (checked) {
      const semCredits = currentSemesterSubjects.reduce((sum, s) => sum + (s.credits || 0), 0);
      setGpaInput(currentSemInfo.officialGpa !== undefined ? String(currentSemInfo.officialGpa) : '');
      setCreditsInput(semCredits > 0 ? String(semCredits) : currentSemInfo.credits > 0 ? String(currentSemInfo.credits) : '20');
      setGpaError('');
      setShowCompleteForm(true);
    } else {
      setConfirmUnlockSem(selectedSemester);
    }
  };

  const handleSaveSemesterCompletion = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGpa = parseFloat(gpaInput);
    const parsedCredits = parseFloat(creditsInput);

    if (Number.isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 10) {
      setGpaError('Please enter a valid official semester GPA between 0 and 10.');
      return;
    }

    updateSemesterRecord(selectedSemester, {
      isCompleted: true,
      officialGpa: Number(parsedGpa.toFixed(2)),
      credits: !Number.isNaN(parsedCredits) && parsedCredits > 0 ? parsedCredits : undefined,
      completedAt: new Date().toISOString(),
    });
    setShowCompleteForm(false);
    setGpaError('');
  };

  const handleConfirmUnlock = () => {
    if (confirmUnlockSem !== null) {
      updateSemesterRecord(confirmUnlockSem, {
        isCompleted: false,
      });
      setConfirmUnlockSem(null);
    }
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim() || isSemesterLocked) return;

    const defaultMax = subType === 'laboratory' || subType === 'project' ? 100 : 40;
    const defaultEntries = createDefaultConvertedAssessments(subType);

    const newSub = addSubject({
      semesterNumber: selectedSemester,
      code: subCode.trim().toUpperCase(),
      name: subName.trim(),
      credits: parseInt(subCredits, 10) || 3,
      type: subType,
      isCompleted: false,
      isFailed: false,
      isRepeated: false,
      isOfficiallyVerified: false,
      internalMaxMarks: defaultMax,
      convertedAssessments: defaultEntries,
      assessments: {
        cie1: { name: 'CIE 1', obtained: 0, max: 50, weight: 20 },
        cie2: { name: 'CIE 2', obtained: 0, max: 50, weight: 20 },
        cie3: { name: 'CIE 3', obtained: 0, max: 100, weight: 40 },
        assignment1: { name: 'A1', obtained: 0, max: 5, weight: 5 },
        assignment2: { name: 'A2', obtained: 0, max: 5, weight: 5 },
        assignment3: { name: 'A3', obtained: 0, max: 10, weight: 10 },
      },
    });

    setExpandedSubjectId(newSub.id);
    setShowAddSubject(false);
    setSubCode('');
    setSubName('');
  };

  const handleEntryChange = (
    subject: AcademicSubject,
    entryId: string,
    field: 'name' | 'obtained' | 'max',
    rawValue: string
  ) => {
    if (isSemesterLocked) return;
    const entries = subject.convertedAssessments || createDefaultConvertedAssessments(subject.type);
    const updated = entries.map((entry) => {
      if (entry.id !== entryId) return entry;
      if (field === 'name') {
        return { ...entry, name: rawValue };
      }
      if (field === 'obtained') {
        const val = rawValue === '' ? null : parseFloat(rawValue);
        return { ...entry, obtained: val !== null && Number.isNaN(val) ? null : val };
      }
      const maxVal = parseFloat(rawValue);
      return { ...entry, max: Number.isNaN(maxVal) ? 0 : Math.max(0, maxVal) };
    });

    updateSubject(subject.id, { convertedAssessments: updated });
  };

  const handleAddCustomAssessment = (subject: AcademicSubject) => {
    if (isSemesterLocked) return;
    const entries = subject.convertedAssessments || createDefaultConvertedAssessments(subject.type);
    const newEntry: ConvertedAssessmentEntry = {
      id: `custom-${Date.now()}`,
      group: 'other',
      name: 'Additional Assessment',
      obtained: null,
      max: 5,
    };
    updateSubject(subject.id, { convertedAssessments: [...entries, newEntry] });
  };

  const handleRemoveCustomAssessment = (subject: AcademicSubject, entryId: string) => {
    if (isSemesterLocked) return;
    const entries = subject.convertedAssessments || [];
    updateSubject(subject.id, {
      convertedAssessments: entries.filter((e) => e.id !== entryId),
    });
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examSubName.trim()) return;

    addExam({
      subjectName: examSubName.trim(),
      subjectCode: examSubCode.trim().toUpperCase() || 'EXAM',
      date: examDate,
      time: examTime,
      locationOrMode: examLocation,
      type: examType,
      syllabusNotes: examNotes.trim() || undefined,
      priority: examPriority,
    });

    setShowAddExam(false);
    setExamSubName('');
    setExamSubCode('');
    setExamNotes('');
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Top CGPA & 8-Semester Progress Banner */}
      <div className="p-6 rounded-3xl bg-white/95 dark:bg-neutral-900/80 border border-slate-200/80 dark:border-neutral-800/80 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-neutral-800/80">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Academic Management & CGPA</h2>
              {eightSemSummary.allEightCompleted && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  All 8 Semesters Completed
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              Credit-weighted cumulative GPA across completed semesters:{' '}
              <span className="font-mono text-slate-700 dark:text-neutral-300">CGPA = Σ(Semester GPA × Credits) / Σ(Credits)</span>
            </p>
          </div>

          <button
            onClick={toggleExamFocusMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors self-start sm:self-auto ${
              data.examFocusMode
                ? 'bg-orange-950/60 text-orange-400 border-orange-700/60 hover:bg-orange-900/60'
                : 'bg-slate-50 dark:bg-neutral-950 text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-neutral-800 hover:text-slate-900 dark:text-white'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{data.examFocusMode ? 'Exam Mode Active' : 'Enable Exam Mode'}</span>
          </button>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
            <span className="text-xs text-slate-500 dark:text-neutral-400">Current CGPA</span>
            <div className="text-3xl font-bold font-mono text-emerald-400 mt-1">
              {eightSemSummary.completedCount > 0 ? eightSemSummary.cgpa.toFixed(2) : '0.00'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
              {eightSemSummary.completedCount === 0
                ? 'No completed semesters yet'
                : eightSemSummary.isApproximation
                ? 'Simple avg (no credits)'
                : 'Credit-weighted (10.0)'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
            <span className="text-xs text-slate-500 dark:text-neutral-400">Completed Semesters</span>
            <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {eightSemSummary.completedCount} <span className="text-sm text-slate-400 dark:text-neutral-500 font-sans">/ 8</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
              {eightSemSummary.remainingCount} remaining
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
            <span className="text-xs text-slate-500 dark:text-neutral-400">Completed Credits</span>
            <div className="text-3xl font-bold font-mono text-cyan-400 mt-1">
              {eightSemSummary.totalCompletedCredits}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">Official completed load</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
            <span className="text-xs text-slate-500 dark:text-neutral-400">Target CGPA</span>
            <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {(data.settings.targetCGPA || 8.5).toFixed(2)}
            </div>
            <div className="text-[11px] text-emerald-400 mt-1">
              {eightSemSummary.cgpa >= (data.settings.targetCGPA || 8.5) ? 'Target Achieved' : 'In Progress'}
            </div>
          </div>
        </div>

        {/* Eight-Semester Academic Calendar */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              8-Semester Academic Calendar
            </span>
            <span className="text-slate-500 dark:text-neutral-400">
              Select a semester to manage subjects & marks
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {eightSemSummary.semesters.map((sem) => {
              const isSelected = selectedSemester === sem.semesterNumber;
              return (
                <button
                  key={sem.semesterNumber}
                  onClick={() => handleSelectSemester(sem.semesterNumber)}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-emerald-500/15 border-emerald-500 shadow-sm'
                      : sem.status === 'Completed'
                      ? 'bg-slate-50/90 dark:bg-neutral-950/80 border-emerald-900/50 hover:border-emerald-700/60'
                      : 'bg-slate-50/60 dark:bg-neutral-950/50 border-slate-200 dark:border-neutral-800 hover:border-slate-300 dark:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs font-bold ${isSelected ? 'text-emerald-300' : 'text-slate-900 dark:text-white'}`}>
                      Sem {sem.semesterNumber}
                    </span>
                    {sem.status === 'Completed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : sem.status === 'In Progress' ? (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-neutral-700 shrink-0" />
                    )}
                  </div>

                  <div>
                    <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                      {sem.isCompleted && sem.officialGpa !== undefined ? sem.officialGpa.toFixed(2) : '—'}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-neutral-400 truncate">{sem.status}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Final 8-Semester Graduation Summary Banner */}
        {eightSemSummary.allEightCompleted && (
          <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Award className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Academic Calendar Completed & Archived
                </h3>
                <p className="text-xs text-slate-700 dark:text-neutral-300 mt-0.5">
                  All 8 semesters are completed. Final Cumulative CGPA:{' '}
                  <span className="font-mono font-bold text-emerald-400">{eightSemSummary.cgpa.toFixed(2)}</span>{' '}
                  across {eightSemSummary.totalCompletedCredits} total credits.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Active Semester Panel */}
      <div className="p-6 rounded-3xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-neutral-800/80">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Semester {selectedSemester}</h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  currentSemInfo.status === 'Completed'
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60'
                    : currentSemInfo.status === 'In Progress'
                    ? 'bg-cyan-950/80 text-cyan-400 border-cyan-800/60'
                    : 'bg-white dark:bg-neutral-900 text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-neutral-800'
                }`}
              >
                {currentSemInfo.status}
              </span>
              {currentSemInfo.isCompleted && currentSemInfo.officialGpa !== undefined && (
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  Official GPA: {currentSemInfo.officialGpa.toFixed(2)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
              {currentSemesterSubjects.length} subjects ·{' '}
              {currentSemesterSubjects.reduce((sum, s) => sum + (s.credits || 0), 0)} credits
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Semester Completion Checkbox */}
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 cursor-pointer text-xs font-semibold text-slate-800 dark:text-neutral-200 hover:border-slate-300 dark:border-neutral-700">
              <input
                type="checkbox"
                checked={currentSemInfo.isCompleted}
                onChange={(e) => handleToggleCompleteCheckbox(e.target.checked)}
                className="rounded border-slate-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-emerald-500 focus:ring-emerald-500"
              />
              <span>Semester Completed</span>
            </label>

            {!isSemesterLocked && (
              <button
                onClick={() => setShowAddSubject(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Subject</span>
              </button>
            )}
          </div>
        </div>

        {/* Inline Semester Completion GPA Form */}
        {showCompleteForm && (
          <form
            onSubmit={handleSaveSemesterCompletion}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-neutral-950 border border-emerald-800/60 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Complete Semester {selectedSemester} & Enter Official GPA
              </h4>
              <button
                type="button"
                onClick={() => setShowCompleteForm(false)}
                className="text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Completing this semester locks its records against accidental edits and includes its official GPA in your cumulative CGPA.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Official Semester GPA (0–10)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g. 8.85"
                  value={gpaInput}
                  onChange={(e) => setGpaInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Semester Credits</label>
                <input
                  type="number"
                  min="1"
                  max="40"
                  placeholder="e.g. 22"
                  value={creditsInput}
                  onChange={(e) => setCreditsInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-emerald-500"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors"
                >
                  Save & Complete
                </button>
                <button
                  type="button"
                  onClick={() => setShowCompleteForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
            {gpaError && (
              <p className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{gpaError}</span>
              </p>
            )}
          </form>
        )}

        {/* Inline Unlock Confirmation */}
        {confirmUnlockSem === selectedSemester && (
          <div className="p-4 rounded-2xl bg-orange-950/30 border border-orange-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-orange-200">
              <Unlock className="w-4 h-4 text-orange-400 shrink-0" />
              <span>
                Are you sure you want to unlock Semester {selectedSemester}? This will allow editing marks and temporarily remove it from completed CGPA until re-completed.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setConfirmUnlockSem(null)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmUnlock}
                className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-neutral-950 font-semibold"
              >
                Confirm Unlock
              </button>
            </div>
          </div>
        )}

        {/* Locked Banner */}
        {isSemesterLocked && confirmUnlockSem !== selectedSemester && (
          <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Semester {selectedSemester} is completed and locked against accidental edits.
              </span>
            </div>
            {!eightSemSummary.allEightCompleted && (
              <button
                onClick={() => setConfirmUnlockSem(selectedSemester)}
                className="text-xs font-semibold text-orange-400 hover:text-orange-300 shrink-0"
              >
                Unlock to Edit
              </button>
            )}
          </div>
        )}

        {/* Add Subject Inline Form */}
        {showAddSubject && !isSemesterLocked && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-neutral-950 border border-slate-300 dark:border-neutral-700 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
                Add Subject to Semester {selectedSemester}
              </h4>
              <button onClick={() => setShowAddSubject(false)} className="text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Subject Code</label>
                  <input
                    type="text"
                    placeholder="e.g. CS6405"
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500 font-mono"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Subject Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Software Engineering"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={subCredits}
                    onChange={(e) => setSubCredits(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Subject Type</label>
                  <select
                    value={subType}
                    onChange={(e) =>
                      setSubType(e.target.value as 'theory' | 'laboratory' | 'project' | 'elective')
                    }
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 focus:outline-hidden"
                  >
                    <option value="theory">Theory (40 Internal + 60 SEE)</option>
                    <option value="elective">Professional Elective (40 Internal + 60 SEE)</option>
                    <option value="laboratory">Laboratory / Practical (100 Internal)</option>
                    <option value="project">Project Work / Capstone (100 Internal)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubject(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Subjects List */}
        {currentSemesterSubjects.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 dark:border-neutral-800 rounded-2xl">
            <GraduationCap className="w-10 h-10 text-neutral-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-neutral-300">No subjects added for Semester {selectedSemester}</p>
            <p className="text-xs text-slate-400 dark:text-neutral-500 mt-1">
              {isSemesterLocked
                ? 'This semester is completed and locked.'
                : 'Click "Add Subject" above to enter subjects and converted portal marks.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {currentSemesterSubjects.map((subject) => {
              const isExpanded = expandedSubjectId === subject.id;
              const isTheory = subject.type === 'theory' || subject.type === 'elective';
              const entries = subject.convertedAssessments || createDefaultConvertedAssessments(subject.type);
              const internalMax = subject.internalMaxMarks ?? (isTheory ? 40 : 100);
              const internalSummary = calculateConvertedInternalMarks(entries, internalMax);

              const expectedSee = subject.expectedSeeMarks ?? 85;
              const canPredictSee = isTheory && internalSummary.hasAllRequiredEntered && internalSummary.validationErrors.length === 0;
              const targetCalc = canPredictSee
                ? calculateSemesterExamTargets(internalSummary.internalTotal, expectedSee, boundaries)
                : null;

              const labGrade = !isTheory && internalSummary.hasAllRequiredEntered
                ? getGradeForMarks(internalSummary.internalTotal, boundaries)
                : null;

              return (
                <div
                  key={subject.id}
                  className={`rounded-2xl border transition-all ${
                    isExpanded
                      ? 'bg-white/90 dark:bg-neutral-950/90 border-slate-300/80 dark:border-neutral-700/80 shadow-lg'
                      : 'bg-slate-50/60 dark:bg-neutral-950/50 border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300/80 dark:border-neutral-700/80'
                  }`}
                >
                  {/* Subject Summary Header */}
                  <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white px-2 py-1 rounded-lg bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800">
                        {subject.code}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{subject.name}</span>
                          <span className="text-[11px] font-normal text-slate-500 dark:text-neutral-400 capitalize">
                            ({subject.type})
                          </span>
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
                          <span>{subject.credits} Credits</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Internal:{' '}
                            {internalSummary.hasAllRequiredEntered
                              ? `${internalSummary.internalTotal} / ${internalSummary.configuredMax}`
                              : 'Pending entries'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        {targetCalc ? (
                          <div className="flex items-baseline gap-2 justify-end">
                            <span className="text-[11px] text-slate-500 dark:text-neutral-400">Predicted:</span>
                            <span className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                              {targetCalc.simulation.predictedFinalScore.toFixed(1)}
                            </span>
                            <span className="text-xs text-slate-400 dark:text-neutral-500 font-mono">/ 100</span>
                            <span
                              className={`font-bold font-mono px-2 py-0.5 rounded text-xs ${
                                targetCalc.simulation.predictedGrade === 'U'
                                  ? 'bg-red-950 text-red-400 border border-red-800'
                                  : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              }`}
                            >
                              {targetCalc.simulation.predictedGrade}
                            </span>
                          </div>
                        ) : labGrade ? (
                          <div className="flex items-baseline gap-2 justify-end">
                            <span className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                              {internalSummary.internalTotal.toFixed(1)}
                            </span>
                            <span className="text-xs text-slate-400 dark:text-neutral-500 font-mono">/ {internalSummary.configuredMax}</span>
                            <span
                              className={`font-bold font-mono px-2 py-0.5 rounded text-xs ${
                                labGrade.isFail
                                  ? 'bg-red-950 text-red-400 border border-red-800'
                                  : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              }`}
                            >
                              {labGrade.grade}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-neutral-500 font-mono">
                            Enter converted marks
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setExpandedSubjectId(isExpanded ? null : subject.id)}
                          className="p-2 rounded-xl text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white hover:bg-slate-100 dark:bg-neutral-800 transition-colors"
                          title="Toggle assessment details"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        {!isSemesterLocked && (
                          <button
                            onClick={() => deleteSubject(subject.id)}
                            className="p-2 rounded-xl text-slate-500 dark:text-neutral-400 hover:text-red-400 hover:bg-slate-100 dark:bg-neutral-800 transition-colors"
                            title="Delete subject"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Direct Converted Marks Entry & SEE Calculator */}
                  {isExpanded && (
                    <div className="p-5 border-t border-slate-200 dark:border-neutral-800 bg-white/85 dark:bg-neutral-900/60 rounded-b-2xl space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Calculator className="w-4 h-4 text-emerald-400" />
                          <span>Converted Internal Marks Entry (Direct Portal Marks)</span>
                        </div>
                        {!isSemesterLocked && (
                          <button
                            type="button"
                            onClick={() => handleAddCustomAssessment(subject)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:text-white text-[11px] self-start sm:self-auto"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Assessment</span>
                          </button>
                        )}
                      </div>

                      {/* Assessment Groups */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {(['cie1', 'cie2', 'cie3'] as const).map((groupKey) => {
                          const groupTitle =
                            groupKey === 'cie1'
                              ? 'CIE 1'
                              : groupKey === 'cie2'
                              ? 'CIE 2'
                              : 'CIE 3 / Model Exam';
                          const groupEntries = entries.filter((e) => e.group === groupKey);
                          return (
                            <div key={groupKey} className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800 space-y-3">
                              <div className="text-xs font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-neutral-800 pb-1.5">
                                {groupTitle}
                              </div>
                              {groupEntries.map((entry) => (
                                <div key={entry.id} className="space-y-1.5">
                                  <input
                                    type="text"
                                    disabled={isSemesterLocked}
                                    value={entry.name}
                                    onChange={(e) => handleEntryChange(subject, entry.id, 'name', e.target.value)}
                                    className="w-full text-[11px] font-medium text-slate-700 dark:text-neutral-300 bg-transparent border-b border-transparent focus:border-slate-300 dark:border-neutral-700 focus:outline-hidden disabled:opacity-70"
                                  />
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="text-[10px] text-slate-400 dark:text-neutral-500 block">Obtained</label>
                                      <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max={entry.max}
                                        disabled={isSemesterLocked}
                                        placeholder="—"
                                        value={entry.obtained === null ? '' : entry.obtained}
                                        onChange={(e) => handleEntryChange(subject, entry.id, 'obtained', e.target.value)}
                                        className="w-full px-2 py-1 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded font-mono text-slate-900 dark:text-white text-xs focus:outline-hidden focus:border-emerald-500 disabled:opacity-60"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[10px] text-slate-400 dark:text-neutral-500 block">Max</label>
                                      <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        disabled={isSemesterLocked}
                                        value={entry.max}
                                        onChange={(e) => handleEntryChange(subject, entry.id, 'max', e.target.value)}
                                        className="w-full px-2 py-1 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded font-mono text-slate-500 dark:text-neutral-400 text-xs focus:outline-hidden disabled:opacity-60"
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })}
                      </div>

                      {/* Additional Custom Assessments */}
                      {entries.some((e) => e.group === 'other') && (
                        <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800 space-y-2.5">
                          <div className="text-xs font-bold text-slate-900 dark:text-white">Additional Assessments</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {entries
                              .filter((e) => e.group === 'other')
                              .map((entry) => (
                                <div key={entry.id} className="p-2.5 rounded-lg bg-white/85 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800 space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <input
                                      type="text"
                                      disabled={isSemesterLocked}
                                      value={entry.name}
                                      onChange={(e) => handleEntryChange(subject, entry.id, 'name', e.target.value)}
                                      className="flex-1 text-xs font-medium text-slate-900 dark:text-white bg-transparent border-b border-slate-200 dark:border-neutral-800 focus:border-emerald-500 focus:outline-hidden"
                                    />
                                    {!isSemesterLocked && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveCustomAssessment(subject, entry.id)}
                                        className="text-slate-400 dark:text-neutral-500 hover:text-red-400"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="text-[10px] text-slate-400 dark:text-neutral-500 block">Obtained</label>
                                      <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max={entry.max}
                                        disabled={isSemesterLocked}
                                        placeholder="—"
                                        value={entry.obtained === null ? '' : entry.obtained}
                                        onChange={(e) => handleEntryChange(subject, entry.id, 'obtained', e.target.value)}
                                        className="w-full px-2 py-1 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded font-mono text-slate-900 dark:text-white text-xs"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[10px] text-slate-400 dark:text-neutral-500 block">Max</label>
                                      <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        disabled={isSemesterLocked}
                                        value={entry.max}
                                        onChange={(e) => handleEntryChange(subject, entry.id, 'max', e.target.value)}
                                        className="w-full px-2 py-1 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded font-mono text-slate-500 dark:text-neutral-400 text-xs"
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Validation Errors */}
                      {internalSummary.validationErrors.length > 0 && (
                        <div className="p-3 rounded-xl bg-red-950/30 border border-red-800/50 text-xs text-red-300 space-y-1">
                          {internalSummary.validationErrors.map((err, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{err}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Internal Summary Breakdown */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800">
                          <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">CIE 1 Total</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {internalSummary.cie1Total} / {internalSummary.cie1Max}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800">
                          <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">CIE 2 Total</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {internalSummary.cie2Total} / {internalSummary.cie2Max}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800">
                          <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">CIE 3 / Model</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {internalSummary.cie3Total} / {internalSummary.cie3Max}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800">
                          <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">Assignments</span>
                          <span className="font-mono font-bold text-cyan-400">
                            {internalSummary.assignmentTotal}
                          </span>
                        </div>
                        <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-800/50">
                          <span className="text-[10px] text-emerald-300 block">Overall Internal</span>
                          <span className="font-mono font-bold text-emerald-400">
                            {internalSummary.hasAllRequiredEntered
                              ? `${internalSummary.internalTotal} / ${internalSummary.configuredMax}`
                              : 'Incomplete'}
                          </span>
                        </div>
                      </div>

                      {/* Semester End Examination & Grade Target Calculator */}
                      {isTheory && (
                        !internalSummary.hasAllRequiredEntered ? (
                          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-neutral-950/60 border border-slate-200 dark:border-neutral-800 text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>
                              Enter all required internal converted marks above to unlock the Semester End Examination (SEE) predictor and Grade Target Calculator.
                            </span>
                          </div>
                        ) : targetCalc ? (
                          <div className="pt-4 border-t border-slate-200 dark:border-neutral-800 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <h5 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                  <Target className="w-4 h-4 text-emerald-400" />
                                  <span>Semester End Examination (SEE) & Grade Target Calculator</span>
                                </h5>
                                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
                                  Final Score = Internal ({targetCalc.internalTotal}/40) + SEE Contribution ((SEE Raw / 100) × 60)
                                </p>
                              </div>
                            </div>

                            {/* Expected SEE Raw Marks Input */}
                            <div className="p-4 rounded-2xl bg-white/90 dark:bg-neutral-950/90 border border-slate-200 dark:border-neutral-800 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex-1 flex items-center gap-3">
                                  <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="1"
                                    disabled={isSemesterLocked}
                                    value={targetCalc.simulation.expectedSeeMarks}
                                    onChange={(e) =>
                                      updateSubject(subject.id, { expectedSeeMarks: parseFloat(e.target.value) || 0 })
                                    }
                                    className="flex-1 accent-emerald-500 cursor-pointer h-2 bg-slate-100 dark:bg-neutral-800 rounded-lg disabled:opacity-50"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <label className="text-xs text-slate-500 dark:text-neutral-400">Expected SEE Raw:</label>
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="1"
                                    disabled={isSemesterLocked}
                                    value={targetCalc.simulation.expectedSeeMarks}
                                    onChange={(e) => {
                                      const val = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
                                      updateSubject(subject.id, { expectedSeeMarks: val });
                                    }}
                                    className="w-20 px-2.5 py-1.5 bg-white dark:bg-neutral-900 border border-slate-300 dark:border-neutral-700 rounded-lg text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:border-cyan-500 disabled:opacity-60"
                                  />
                                  <span className="text-xs text-slate-400 dark:text-neutral-500 font-mono">/ 100</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-200/80 dark:border-neutral-800/80 text-xs">
                                <div className="p-2.5 rounded-lg bg-white/85 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800">
                                  <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">Internal</span>
                                  <span className="font-mono text-slate-800 dark:text-neutral-200 font-semibold">{targetCalc.internalTotal.toFixed(1)} / 40</span>
                                </div>
                                <div className="p-2.5 rounded-lg bg-white/85 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800">
                                  <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">SEE Raw</span>
                                  <span className="font-mono text-slate-800 dark:text-neutral-200 font-semibold">{targetCalc.simulation.expectedSeeMarks} / 100</span>
                                </div>
                                <div className="p-2.5 rounded-lg bg-white/85 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800">
                                  <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">SEE Contribution</span>
                                  <span className="font-mono text-cyan-400 font-semibold">{targetCalc.simulation.seeContribution.toFixed(1)} / 60</span>
                                </div>
                                <div className="p-2.5 rounded-lg bg-white/85 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800">
                                  <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">Final Score</span>
                                  <span className="font-mono text-slate-900 dark:text-white font-bold">{targetCalc.simulation.predictedFinalScore.toFixed(1)} / 100</span>
                                </div>
                                <div className="col-span-2 sm:col-span-1 p-2.5 rounded-lg bg-white/85 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800">
                                  <span className="text-[10px] text-slate-500 dark:text-neutral-400 block">Predicted Grade</span>
                                  <span className="font-mono text-emerald-400 font-bold">
                                    {targetCalc.simulation.predictedGrade} ({targetCalc.simulation.predictedGradePoint} pts)
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Motivational Feedback */}
                            <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-xs text-slate-800 dark:text-neutral-200 flex items-start gap-2.5">
                              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div className="flex-1 leading-relaxed">{targetCalc.motivationalMessage}</div>
                            </div>

                            {/* Grade Target Table */}
                            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-neutral-800 bg-slate-50/70 dark:bg-neutral-950/60">
                              <table className="w-full text-xs text-left">
                                <thead>
                                  <tr className="border-b border-slate-200 dark:border-neutral-800 text-slate-500 dark:text-neutral-400 bg-slate-100/80 dark:bg-neutral-900/40">
                                    <th className="py-2.5 px-3">Target Grade</th>
                                    <th className="py-2.5 px-3">Minimum SEE Marks</th>
                                    <th className="py-2.5 px-3">Status</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-800/60">
                                  {targetCalc.targetRows.map((row) => (
                                    <tr
                                      key={row.grade}
                                      className={
                                        row.isHighestAchievable
                                          ? 'bg-emerald-950/20'
                                          : 'hover:bg-white dark:bg-neutral-900/30'
                                      }
                                    >
                                      <td className="py-2 px-3 font-mono font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <span>{row.grade}</span>
                                        {row.isHighestAchievable && (
                                          <span className="text-[10px] uppercase font-sans font-semibold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/60">
                                            Highest Achievable
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-2 px-3 font-mono font-semibold text-cyan-300">
                                        {row.requiredSeeMarks !== null ? `${row.requiredSeeMarks} / 100` : ''}
                                      </td>
                                      <td className="py-2 px-3">
                                        {row.status !== 'Blank' ? (
                                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-cyan-950/80 text-cyan-300 border border-cyan-800/60">
                                            {row.status}
                                          </span>
                                        ) : null}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Exam Timetable & Schedule */}
      <div className="p-6 rounded-3xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-neutral-800/80">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Exam Timetable & Schedule</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              CIE model exams, practicals, and university semester end examinations
            </p>
          </div>

          <button
            onClick={() => setShowAddExam(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-orange-500/20 text-orange-300 border border-orange-500/40 hover:bg-orange-500/30 transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Exam Schedule</span>
          </button>
        </div>

        {showAddExam && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-neutral-950 border border-slate-300 dark:border-neutral-700 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Schedule Examination</h4>
              <button onClick={() => setShowAddExam(false)} className="text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateExam} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Subject Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Design & Analysis of Algorithms"
                    value={examSubName}
                    onChange={(e) => setExamSubName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Subject Code</label>
                  <input
                    type="text"
                    placeholder="CS6401"
                    value={examSubCode}
                    onChange={(e) => setExamSubCode(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-orange-500 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Exam Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={examTime}
                    onChange={(e) => setExamTime(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Exam Type</label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as Exam['type'])}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200"
                  >
                    <option value="CIE 1">CIE 1</option>
                    <option value="CIE 2">CIE 2</option>
                    <option value="Model Exam">Model Exam (CIE 3)</option>
                    <option value="End Semester">End Semester University Exam</option>
                    <option value="Practical">Laboratory Practical</option>
                    <option value="Quiz">Assessment Quiz</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Hall / Location</label>
                  <input
                    type="text"
                    value={examLocation}
                    onChange={(e) => setExamLocation(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExam(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-orange-500 hover:bg-orange-400 text-neutral-950 rounded-xl"
                >
                  Save Exam
                </button>
              </div>
            </form>
          </div>
        )}

        {data.exams.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-neutral-500 py-6 text-center">No exams scheduled in timetable.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.exams.map((exam) => {
              const diffTime = new Date(exam.date).getTime() - new Date(todayStr).getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              const countdown =
                diffDays < 0 ? 'Concluded' : diffDays === 0 ? 'Today' : diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`;

              return (
                <div
                  key={exam.id}
                  className="p-4 rounded-2xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono font-bold text-orange-400 px-2 py-0.5 rounded bg-orange-950/40 border border-orange-800/40">
                        {exam.type}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-800 dark:text-neutral-200">{countdown}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{exam.subjectName}</h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                      {exam.subjectCode} · {exam.date} · {exam.time}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">Location: {exam.locationOrMode}</p>
                    {exam.syllabusNotes && (
                      <div className="mt-3 p-2.5 rounded-xl bg-white/95 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 text-[11px] text-slate-700 dark:text-neutral-300">
                        <span className="text-slate-500 dark:text-neutral-400 font-medium">Syllabus: </span>
                        {exam.syllabusNotes}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-end pt-3 mt-3 border-t border-slate-200/60 dark:border-neutral-800/60">
                    <button
                      onClick={() => deleteExam(exam.id)}
                      className="p-1.5 rounded-lg text-slate-500 dark:text-neutral-400 hover:text-red-400 hover:bg-slate-100 dark:bg-neutral-800 transition-colors"
                      title="Delete exam"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
