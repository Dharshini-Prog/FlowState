import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  ExternalLink,
  Flame,
  Clock,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Target,
  Award,
  GraduationCap,
  Edit3,
  X,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Course, SkillCourse, SkillCourseType } from '../types';
import { getLocalDateString, getOffsetLocalDateString } from '../utils/gamification';

const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 365];

export const CoursesView: React.FC = () => {
  const {
    data,
    addSkillCourse,
    deleteSkillCourse,
    logSkillCourseActivity,
    addCourse,
    updateCourse,
    deleteCourse,
  } = useData();

  const [activeTab, setActiveTab] = useState<'skills' | 'college'>('skills');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // College Course form state
  const [showCollegeForm, setShowCollegeForm] = useState(false);
  const [editingCollegeId, setEditingCollegeId] = useState<string | null>(null);
  const [collegeCode, setCollegeCode] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [collegeSemester, setCollegeSemester] = useState('1');
  const [collegeCredits, setCollegeCredits] = useState('3');
  const [collegeInstructor, setCollegeInstructor] = useState('');
  const [collegeTargetGrade, setCollegeTargetGrade] = useState('A+');
  const [collegeCategory, setCollegeCategory] = useState<'Theory' | 'Lab' | 'Project'>('Theory');
  const [collegeNotes, setCollegeNotes] = useState('');

  // Add Skill Course form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Programming');
  const [platform, setPlatform] = useState('Self-study');
  const [courseType, setCourseType] = useState<SkillCourseType>('habit' as unknown as SkillCourseType);
  const [selectedType, setSelectedType] = useState<SkillCourseType>('flexible');
  const [startDate, setStartDate] = useState(() => getLocalDateString());
  const [targetDate, setTargetDate] = useState(() => getOffsetLocalDateString(90));
  const [dailyTarget, setDailyTarget] = useState('30');
  const [weeklyGoal, setWeeklyGoal] = useState('5');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');

  // Log activity form state
  const [logMinutes, setLogMinutes] = useState('30');
  const [logNotes, setLogNotes] = useState('');

  const skillCourses = data.skillCourses || [];
  const selectedCourse = skillCourses.find((c) => c.id === selectedCourseId);
  const today = getLocalDateString();

  const handleCreateSkillCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const colors = ['#10b981', '#06b6d4', '#8b5cf6', '#ec4899', '#f59e0b'];
    const color = colors[skillCourses.length % colors.length];

    let durationDays: number | undefined;
    if (selectedType === 'duration' && targetDate) {
      const start = new Date(`${startDate}T00:00:00`);
      const end = new Date(`${targetDate}T00:00:00`);
      durationDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
    }

    addSkillCourse({
      name: name.trim(),
      category: category.trim() || 'General',
      platform: platform.trim() || 'Self-study',
      courseType: selectedType,
      startDate,
      durationDays,
      targetCompletionDate: selectedType === 'duration' ? targetDate : undefined,
      dailyTargetMinutes: parseInt(dailyTarget, 10) || 20,
      weeklyGoalDays: parseInt(weeklyGoal, 10) || 5,
      reminderEnabled: true,
      reminderTime: '19:00',
      description: description.trim() || undefined,
      url: url.trim() || undefined,
      color,
    });

    setShowAddModal(false);
    setName('');
    setDescription('');
    setUrl('');
  };

  const handleLogActivity = (course: SkillCourse, e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(logMinutes, 10) || course.dailyTargetMinutes;
    logSkillCourseActivity(course.id, {
      date: today,
      durationMinutes: mins,
      notes: logNotes.trim() || undefined,
    });
    setLogNotes('');
  };

  const resetCollegeForm = () => {
    setEditingCollegeId(null);
    setCollegeCode('');
    setCollegeName('');
    setCollegeSemester('1');
    setCollegeCredits('3');
    setCollegeInstructor('');
    setCollegeTargetGrade('A+');
    setCollegeCategory('Theory');
    setCollegeNotes('');
    setShowCollegeForm(false);
  };

  const openEditCollegeCourse = (course: Course) => {
    setEditingCollegeId(course.id);
    setCollegeCode(course.code);
    setCollegeName(course.name);
    setCollegeSemester(String(course.semester));
    setCollegeCredits(String(course.credits));
    setCollegeInstructor(course.instructor || '');
    setCollegeTargetGrade(course.targetGrade || 'A+');
    setCollegeCategory(course.category || 'Theory');
    setCollegeNotes(course.notes || '');
    setShowCollegeForm(true);
  };

  const handleSaveCollegeCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeCode.trim() || !collegeName.trim()) return;

    const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'];
    const color = colors[data.courses.length % colors.length];

    if (editingCollegeId) {
      updateCourse(editingCollegeId, {
        code: collegeCode.trim().toUpperCase(),
        name: collegeName.trim(),
        semester: parseInt(collegeSemester, 10) || 1,
        credits: parseFloat(collegeCredits) || 3,
        instructor: collegeInstructor.trim() || undefined,
        targetGrade: collegeTargetGrade,
        category: collegeCategory,
        notes: collegeNotes.trim() || undefined,
      });
    } else {
      addCourse({
        code: collegeCode.trim().toUpperCase(),
        name: collegeName.trim(),
        semester: parseInt(collegeSemester, 10) || 1,
        credits: parseFloat(collegeCredits) || 3,
        instructor: collegeInstructor.trim() || undefined,
        targetGrade: collegeTargetGrade,
        category: collegeCategory,
        notes: collegeNotes.trim() || undefined,
        color,
        progress: 0,
        resources: [],
      });
    }

    resetCollegeForm();
  };

  // Individual Course Dashboard
  if (selectedCourse) {
    const isDuration = selectedCourse.courseType === 'duration';
    const totalMinutes = selectedCourse.activities.reduce((sum, a) => sum + a.durationMinutes, 0);
    const practicedToday = selectedCourse.lastActivityDate === today;
    const nextMilestone = STREAK_MILESTONES.find((m) => m > selectedCourse.currentStreak) || 365;

    let daysCompleted = 0;
    let daysRemaining = 0;
    let completionPct = 0;
    if (isDuration && selectedCourse.durationDays) {
      const start = new Date(`${selectedCourse.startDate}T00:00:00`);
      const now = new Date(`${today}T00:00:00`);
      daysCompleted = Math.max(0, Math.round((now.getTime() - start.getTime()) / 86400000));
      daysRemaining = Math.max(0, selectedCourse.durationDays - daysCompleted);
      completionPct = Math.min(100, Math.round((daysCompleted / selectedCourse.durationDays) * 100));
    }

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = getOffsetLocalDateString(i - 6);
      const mins = selectedCourse.activities
        .filter((a) => a.date === d)
        .reduce((s, a) => s + a.durationMinutes, 0);
      return { date: d, label: new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }), done: mins >= selectedCourse.dailyTargetMinutes, mins };
    });

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedCourseId(null)}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Courses</span>
        </button>

        {/* Course Hero */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-sky-500/15 via-violet-500/10 to-emerald-500/15 dark:from-sky-950/40 dark:via-neutral-900/90 dark:to-emerald-950/30 border border-sky-200 dark:border-sky-800/50 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-700 dark:text-sky-300">
                  {selectedCourse.platform}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-500/20 text-violet-700 dark:text-violet-300">
                  {isDuration ? 'Duration-Based' : 'Habit-Based'}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{selectedCourse.name}</h2>
              {selectedCourse.description && (
                <p className="text-xs text-slate-600 dark:text-neutral-400 mt-1">{selectedCourse.description}</p>
              )}
            </div>

            {selectedCourse.url && (
              <a
                href={selectedCourse.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-200 hover:opacity-90 self-start"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Course</span>
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
              <span className="text-[11px] text-slate-500 dark:text-neutral-400 block">Current Streak</span>
              <div className="text-2xl font-bold font-mono text-orange-500 flex items-center gap-1.5 mt-0.5">
                <Flame className="w-5 h-5" />
                <span>{selectedCourse.currentStreak}d</span>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
              <span className="text-[11px] text-slate-500 dark:text-neutral-400 block">Longest Streak</span>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {selectedCourse.longestStreak}d
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
              <span className="text-[11px] text-slate-500 dark:text-neutral-400 block">Total Time</span>
              <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400 mt-0.5">
                {Math.round(totalMinutes / 60)}h {totalMinutes % 60}m
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800">
              <span className="text-[11px] text-slate-500 dark:text-neutral-400 block">
                {isDuration ? 'Days Remaining' : 'Active Days'}
              </span>
              <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                {isDuration ? `${daysRemaining}d` : selectedCourse.totalActiveDays}
              </div>
            </div>
          </div>

          {isDuration && (
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-neutral-300">
                <span>Timeline Progress ({daysCompleted} / {selectedCourse.durationDays} days)</span>
                <span className="font-mono font-bold">{completionPct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/70 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Daily Check-In & 7-Day Streak Calendar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={(e) => handleLogActivity(selectedCourse, e)}
            className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Log Today&apos;s Learning Activity</span>
              </h3>
              {practicedToday && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  Completed Today ✓
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">
                  Minutes Spent (Target: {selectedCourse.dailyTargetMinutes}m)
                </label>
                <input
                  type="number"
                  min="1"
                  value={logMinutes}
                  onChange={(e) => setLogMinutes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Notes</label>
                <input
                  type="text"
                  placeholder="What did you learn today?"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-900 dark:text-white shadow-sm"
            >
              Record Learning Session (+20 XP, +5 💎)
            </button>
          </form>

          <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>7-Day Consistency</span>
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-neutral-400">
                Next Milestone: {nextMilestone}d
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {last7Days.map((day) => (
                <div
                  key={day.date}
                  className={`p-2.5 rounded-2xl border text-center ${
                    day.done
                      ? 'bg-orange-500/15 border-orange-400/60 text-orange-600 dark:text-orange-300'
                      : 'bg-slate-50 dark:bg-neutral-950/60 border-slate-200 dark:border-neutral-800 text-slate-400 dark:text-neutral-500'
                  }`}
                >
                  <div className="text-[10px] font-bold">{day.label}</div>
                  <div className="text-base my-1">{day.done ? '🔥' : '·'}</div>
                  <div className="text-[10px] font-mono">{day.mins}m</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 self-start">
          <button
            onClick={() => setActiveTab('skills')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'skills'
                ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-neutral-400'
            }`}
          >
            Personal Skills & Habits ({skillCourses.length})
          </button>
          <button
            onClick={() => setActiveTab('college')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'college'
                ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-neutral-400'
            }`}
          >
            College Courses ({data.courses.length})
          </button>
        </div>

        {activeTab === 'skills' ? (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Personal Skill</span>
          </button>
        ) : (
          <button
            onClick={() => {
              resetCollegeForm();
              setShowCollegeForm(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-400 hover:to-indigo-400 text-white shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add College Course</span>
          </button>
        )}
      </div>

      {/* Add Skill Course Inline Form */}
      {showAddModal && activeTab === 'skills' && (
        <form
          onSubmit={handleCreateSkillCourse}
          className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 shadow-lg space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add Personal Learning or Habit Course</h3>
            <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedType('flexible')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                selectedType === 'flexible'
                  ? 'bg-pink-500/10 border-pink-500 text-slate-900 dark:text-white'
                  : 'bg-slate-50 dark:bg-neutral-950 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400'
              }`}
            >
              <div className="text-xs font-bold">Habit-Based Learning (Indefinite)</div>
              <div className="text-[11px] opacity-75 mt-0.5">e.g. Japanese on Duolingo, Daily Coding, Reading</div>
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('duration')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                selectedType === 'duration'
                  ? 'bg-cyan-500/10 border-cyan-500 text-slate-900 dark:text-white'
                  : 'bg-slate-50 dark:bg-neutral-950 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400'
              }`}
            >
              <div className="text-xs font-bold">Duration-Based Learning (Fixed Target)</div>
              <div className="text-[11px] opacity-75 mt-0.5">e.g. DSA in 6 months, AWS Cert in 2 months</div>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Course Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Japanese N5"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
              >
                <option value="Duolingo">Duolingo</option>
                <option value="Coursera">Coursera</option>
                <option value="Udemy">Udemy</option>
                <option value="YouTube">YouTube</option>
                <option value="Scrimba">Scrimba</option>
                <option value="AWS Skill Builder">AWS Skill Builder</option>
                <option value="Self-study">Self-study</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Daily Target (mins)</label>
              <input
                type="number"
                min="5"
                value={dailyTarget}
                onChange={(e) => setDailyTarget(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          {selectedType === 'duration' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Target Completion Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-1.5 text-xs text-slate-500">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-900 dark:text-white">
              Create Course
            </button>
          </div>
        </form>
      )}

      {/* Skill Courses Grid */}
      {activeTab === 'skills' ? (
        skillCourses.length === 0 && !showAddModal ? (
          <div className="p-10 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-cyan-50 dark:from-emerald-950/30 dark:via-neutral-900 dark:to-cyan-950/20 border border-emerald-200/80 dark:border-emerald-800/40 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Build your personal skills & habits
              </h3>
              <p className="text-xs text-slate-600 dark:text-neutral-400">
                Track self-paced learning, language practice (such as Japanese on Duolingo), daily coding, reading, or certifications with streaks.
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Your First Skill or Habit</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skillCourses.map((course) => {
            const practicedToday = course.lastActivityDate === today;
            return (
              <div
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className="p-5 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm hover:border-emerald-400/60 transition-all cursor-pointer space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300">
                        {course.platform}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300">
                        {course.courseType === 'duration' ? 'Duration-Based' : 'Habit-Based'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2">{course.name}</h3>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSkillCourse(course.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500"
                    title="Delete course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5 font-mono font-bold text-orange-500">
                    <Flame className="w-4 h-4" />
                    <span>{course.currentStreak} day streak</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      practicedToday
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400'
                    }`}
                  >
                    {practicedToday ? 'Done Today ✓' : `Target: ${course.dailyTargetMinutes}m`}
                  </span>
                </div>
              </div>
            );
          })}
          </div>
        )
      ) : (
        <div className="space-y-6">
          {/* College Course Creation / Edit Form */}
          {showCollegeForm && (
            <form
              onSubmit={handleSaveCollegeCourse}
              className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 shadow-lg space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {editingCollegeId ? 'Edit College Course' : 'Add College Course'}
                </h3>
                <button
                  type="button"
                  onClick={resetCollegeForm}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS6401"
                    value={collegeCode}
                    onChange={(e) => setCollegeCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Course Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Operating Systems"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Semester (1–8)</label>
                  <select
                    value={collegeSemester}
                    onChange={(e) => setCollegeSemester(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                      <option key={sem} value={sem}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    step="0.5"
                    value={collegeCredits}
                    onChange={(e) => setCollegeCredits(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Instructor Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. A. Sharma"
                    value={collegeInstructor}
                    onChange={(e) => setCollegeInstructor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Target Grade</label>
                  <select
                    value={collegeTargetGrade}
                    onChange={(e) => setCollegeTargetGrade(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  >
                    {['O', 'A+', 'A', 'B+', 'B', 'C'].map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Course Category</label>
                  <select
                    value={collegeCategory}
                    onChange={(e) => setCollegeCategory(e.target.value as 'Theory' | 'Lab' | 'Project')}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="Theory">Theory</option>
                    <option value="Lab">Lab</option>
                    <option value="Project">Project</option>
                  </select>
                </div>
              </div>

              <div className="text-xs">
                <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Course Notes</label>
                <textarea
                  rows={2}
                  placeholder="Syllabus highlights, exam dates, or study notes..."
                  value={collegeNotes}
                  onChange={(e) => setCollegeNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetCollegeForm}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-400 hover:to-indigo-400 text-white shadow-sm"
                >
                  {editingCollegeId ? 'Update Course' : 'Save Course'}
                </button>
              </div>
            </form>
          )}

          {/* Friendly Empty State */}
          {data.courses.length === 0 && !showCollegeForm ? (
            <div className="p-10 rounded-3xl bg-gradient-to-br from-violet-50 via-white to-sky-50 dark:from-violet-950/30 dark:via-neutral-900 dark:to-sky-950/20 border border-violet-200/80 dark:border-violet-800/40 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white flex items-center justify-center shadow-md">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Your academic journey starts here!
                </h3>
                <p className="text-xs text-slate-600 dark:text-neutral-400">
                  Add your college courses to track semesters, credits, target grades, and syllabus progress.
                </p>
              </div>
              <button
                onClick={() => {
                  resetCollegeForm();
                  setShowCollegeForm(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-400 hover:to-indigo-400 text-white shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Your First College Course</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.courses.map((course) => (
                <div
                  key={course.id}
                  className="p-5 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono font-bold text-violet-600 dark:text-violet-400">
                          {course.code} · Sem {course.semester}
                        </span>
                        {course.category && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300">
                            {course.category}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          {course.credits} Credits
                        </span>
                        {course.targetGrade && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                            Target: {course.targetGrade}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">{course.name}</h3>
                      {course.instructor && (
                        <p className="text-xs text-slate-500 dark:text-neutral-400">{course.instructor}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditCollegeCourse(course)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-violet-500"
                        title="Edit course"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteCourse(course.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500"
                        title="Delete course"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {course.notes && (
                    <p className="text-xs text-slate-600 dark:text-neutral-400 bg-slate-50 dark:bg-neutral-950/60 p-2.5 rounded-xl border border-slate-100 dark:border-neutral-800">
                      {course.notes}
                    </p>
                  )}

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-600 dark:text-neutral-400">
                      <span>Syllabus Progress</span>
                      <span className="font-mono font-bold">{course.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-neutral-950 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full" style={{ width: `${course.progress}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
