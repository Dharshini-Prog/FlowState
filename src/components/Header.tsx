import React, { useState } from 'react';
import { Menu, Play, Pause, RotateCcw, Plus, ShieldAlert, Sparkles, Check } from 'lucide-react';
import { ActivePage } from './Sidebar';
import { useFocusTimer } from '../context/FocusTimerContext';
import { useData } from '../context/DataContext';

interface HeaderProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  setMobileOpen: (open: boolean) => void;
}

const pageTitles: Record<ActivePage, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Personal productivity & academic command center' },
  focus: { title: 'Focus Station', subtitle: 'Deep work sessions with Pomodoro intervals' },
  tasks: { title: 'Task Management', subtitle: 'Track and organize your priorities and study deadlines' },
  weekly: { title: 'Weekly Planner', subtitle: 'Horizontal study timetable & scheduled sessions' },
  monthly: { title: 'Monthly Planner', subtitle: 'Monthly calendar view, deadline mapping & big goals' },
  courses: { title: 'All Courses', subtitle: 'Curriculum syllabus, resources, and progress tracking' },
  skillrack: { title: 'Skillrack & Coding', subtitle: 'Daily coding challenges, algorithms, and practice logs' },
  academics: { title: 'Academics & Grading', subtitle: 'University grading scale, CIE internal calculator & CGPA' },
  rewards: { title: 'Rewards & XP', subtitle: 'XP, Diamonds, Treasure Chests & Achievement Badges' },
  analytics: { title: 'Analytics', subtitle: 'Performance trends, focus duration, and study metrics' },
  settings: { title: 'Settings', subtitle: 'Customizable preferences, grading rules, and data backup' },
};

export const Header: React.FC<HeaderProps> = ({ activePage, setActivePage, setMobileOpen }) => {
  const { isRunning, timeLeft, startTimer, pauseTimer, resetTimer, formatTime, mode } = useFocusTimer();
  const { data, toggleExamFocusMode, addTask } = useData();

  // Quick inline add task modal/dropdown from header
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [quickCategory, setQuickCategory] = useState<'Study' | 'Coding' | 'Academics' | 'Japanese' | 'Personal' | 'General'>('Study');

  // Formatted date
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    const todayStr = new Date().toISOString().split('T')[0];
    addTask({
      title: quickTitle.trim(),
      dueDate: todayStr,
      priority: quickPriority,
      category: quickCategory,
      completed: false,
    });

    setQuickTitle('');
    setQuickAddOpen(false);
  };

  const meta = pageTitles[activePage] || { title: 'FlowState', subtitle: '' };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8 py-3.5 border-b border-slate-200/80 dark:border-neutral-800/80 bg-slate-50/90 dark:bg-neutral-950/80 backdrop-blur-md">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 -ml-2 rounded-lg text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white hover:bg-white dark:bg-neutral-900 md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg lg:text-xl font-bold tracking-tight text-slate-900 dark:text-white">{meta.title}</h1>
            <span className="text-xs text-slate-500 dark:text-neutral-400 font-medium hidden sm:inline-block">
              · {dateStr}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-neutral-400 hidden md:block">{meta.subtitle}</p>
        </div>
      </div>

      {/* Right: Quick Actions */}
      <div className="flex items-center gap-2.5">
        {/* Exam Focus Mode Toggle */}
        <button
          onClick={toggleExamFocusMode}
          title={data.examFocusMode ? 'Exam Focus Mode is ON' : 'Turn on Exam Focus Mode'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            data.examFocusMode
              ? 'bg-orange-950/60 text-orange-400 border-orange-700/60 hover:bg-orange-900/60'
              : 'bg-white/95 dark:bg-neutral-900/80 text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-neutral-800 hover:text-slate-900 dark:text-white hover:border-slate-300 dark:border-neutral-700'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Exam Mode</span>
          <span className={`w-1.5 h-1.5 rounded-full ${data.examFocusMode ? 'bg-orange-400' : 'bg-neutral-600'}`} />
        </button>

        {/* Global Focus Timer Widget */}
        <div className="flex items-center gap-1.5 bg-white/95 dark:bg-neutral-900/90 border border-slate-200 dark:border-neutral-800 px-2.5 py-1 rounded-xl">
          <button
            onClick={() => setActivePage('focus')}
            className="flex items-center gap-1.5 text-xs hover:text-emerald-300 transition-colors"
            title="Go to Focus station"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-500'
              }`}
            />
            <span className="font-mono font-medium text-slate-800 dark:text-neutral-200">{formatTime(timeLeft)}</span>
            <span className="text-[11px] text-slate-500 dark:text-neutral-400 hidden xl:inline">
              ({mode === 'focus' ? 'Focus' : 'Break'})
            </span>
          </button>

          <div className="h-3 w-px bg-slate-100 dark:bg-neutral-800 mx-0.5" />

          {isRunning ? (
            <button
              onClick={pauseTimer}
              className="p-1 rounded text-slate-700 dark:text-neutral-300 hover:text-amber-400 hover:bg-slate-100 dark:bg-neutral-800"
              title="Pause timer"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={startTimer}
              className="p-1 rounded text-slate-700 dark:text-neutral-300 hover:text-emerald-400 hover:bg-slate-100 dark:bg-neutral-800"
              title="Start timer"
            >
              <Play className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={resetTimer}
            className="p-1 rounded text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:text-neutral-200 hover:bg-slate-100 dark:bg-neutral-800"
            title="Reset timer"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>

        {/* Quick Task Add Button */}
        <div className="relative">
          <button
            onClick={() => setQuickAddOpen(!quickAddOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Task</span>
          </button>

          {/* Quick Add Popover */}
          {quickAddOpen && (
            <div className="absolute right-0 mt-2 w-80 p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-slate-300/80 dark:border-neutral-700/80 shadow-2xl z-50 animate-in fade-in zoom-in-95">
              <div className="text-xs font-semibold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
                <span>Quick Add Task for Today</span>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleQuickAddSubmit} className="space-y-2.5">
                <input
                  type="text"
                  autoFocus
                  placeholder="Task title (e.g. Solve 3 DSA problems)"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-lg text-slate-900 dark:text-white placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
                />

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Priority</label>
                    <select
                      value={quickPriority}
                      onChange={(e) => setQuickPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                      className="w-full px-2 py-1 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded text-slate-800 dark:text-neutral-200 text-xs focus:outline-hidden focus:border-emerald-500"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Category</label>
                    <select
                      value={quickCategory}
                      onChange={(e) =>
                        setQuickCategory(
                          e.target.value as 'Study' | 'Coding' | 'Academics' | 'Japanese' | 'Personal' | 'General'
                        )
                      }
                      className="w-full px-2 py-1 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded text-slate-800 dark:text-neutral-200 text-xs focus:outline-hidden focus:border-emerald-500"
                    >
                      <option value="Study">Study</option>
                      <option value="Coding">Coding</option>
                      <option value="Academics">Academics</option>
                      <option value="Japanese">Japanese</option>
                      <option value="Personal">Personal</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setQuickAddOpen(false)}
                    className="px-2.5 py-1 text-xs text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!quickTitle.trim()}
                    className="px-3 py-1 text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg disabled:opacity-50 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
