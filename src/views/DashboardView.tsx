import React, { useState } from 'react';
import {
  Flame,
  Clock,
  CheckCircle2,
  TrendingUp,
  Play,
  Pause,
  Plus,
  Calendar,
  AlertCircle,
  ArrowRight,
  BookOpen,
  Code2,
  Languages,
  Check,
  Trash2,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useFocusTimer } from '../context/FocusTimerContext';
import { ActivePage } from '../components/Sidebar';
import { Task } from '../types';
import { useAuth } from '../context/AuthContext';

interface DashboardViewProps {
  setActivePage: (page: ActivePage) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActivePage }) => {
  const { data, metrics, toggleTask, deleteTask, addTask } = useData();
  const { isRunning, timeLeft, formatTime, startTimer, pauseTimer, mode } = useFocusTimer();

  const { profile } = useAuth();

  // Inline task creation in Dashboard
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [newCategory, setNewCategory] = useState<'Study' | 'Coding' | 'Academics' | 'Japanese' | 'Personal' | 'General'>('Study');

  // Greeting based on real local time
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const displayName = profile?.displayName || data.settings.displayName || 'Scholar';

  const handleInlineAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addTask({
      title: newTitle.trim(),
      dueDate: metrics.todayDateStr,
      priority: newPriority,
      category: newCategory,
      completed: false,
    });
    setNewTitle('');
  };

  // Filter tasks for today
  const todayTasks = data.tasks.filter((t) => t.dueDate === metrics.todayDateStr);

  // If exam focus mode is on, highlight or prioritize exams and academic tasks
  const displayTasks = data.examFocusMode
    ? [...todayTasks].sort((a, b) => {
        if (a.category === 'Academics' && b.category !== 'Academics') return -1;
        if (a.category !== 'Academics' && b.category === 'Academics') return 1;
        return 0;
      })
    : todayTasks;

  // Upcoming exams within 14 days
  const upcomingExams = data.exams
    .filter((e) => e.date >= metrics.todayDateStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  // Calculate days remaining helper
  const getDaysLeft = (targetDateStr: string) => {
    const diffTime = new Date(targetDateStr).getTime() - new Date(metrics.todayDateStr).getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `In ${diffDays} days`;
  };

  // Weekly progress calculation (tasks completed in last 7 days)
  const last7DaysTasks = data.tasks.filter((t) => {
    const diff = (new Date(metrics.todayDateStr).getTime() - new Date(t.dueDate).getTime()) / (1000 * 3600 * 24);
    return diff >= 0 && diff <= 7;
  });
  const weeklyCompleted = last7DaysTasks.filter((t) => t.completed).length;
  const weeklyTotal = last7DaysTasks.length;
  const weeklyRate = weeklyTotal > 0 ? Math.round((weeklyCompleted / weeklyTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-200/60 dark:border-neutral-800/60">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {greeting}, {displayName}!
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-neutral-400 mt-1">
            Small steps every day lead to big changes. Ready to enter the flow state?
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActivePage('focus')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-colors shadow-lg shadow-emerald-500/10"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch Deep Work</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Productivity Score */}
        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300/80 dark:border-neutral-700/80 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400 mb-2">
            <span>Productivity Score</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white font-mono">{metrics.productivityScore}</span>
            <span className="text-xs text-slate-400 dark:text-neutral-500 font-mono">/ 100</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-neutral-800/80 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${metrics.productivityScore}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-2 flex items-center justify-between">
            <span>Daily target progress</span>
            <span className="text-emerald-400 font-medium">
              {metrics.productivityScore >= 80 ? 'Optimal Flow' : 'Building Momentum'}
            </span>
          </div>
        </div>

        {/* Focus Time Today */}
        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300/80 dark:border-neutral-700/80 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400 mb-2">
            <span>Focus Time Today</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white font-mono">{metrics.todayFocusMinutes}</span>
            <span className="text-xs text-slate-500 dark:text-neutral-400">mins</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-neutral-800/80 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-cyan-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  (metrics.todayFocusMinutes / (data.settings.defaultFocusDuration * 2 || 50)) * 100
                )}%`,
              }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-2 flex items-center justify-between">
            <span>Target: {data.settings.defaultFocusDuration * 2} mins</span>
            <span className="text-cyan-400 font-medium font-mono">
              {Math.round((metrics.todayFocusMinutes / 60) * 10) / 10} hrs
            </span>
          </div>
        </div>

        {/* Tasks Completed */}
        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300/80 dark:border-neutral-700/80 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400 mb-2">
            <span>Tasks Completed</span>
            <CheckCircle2 className="w-4 h-4 text-violet-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white font-mono">{metrics.todayTasksCompleted}</span>
            <span className="text-xs text-slate-500 dark:text-neutral-400 font-mono">/ {metrics.todayTasksTotal} today</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-neutral-800/80 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-violet-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${
                  metrics.todayTasksTotal > 0
                    ? Math.round((metrics.todayTasksCompleted / metrics.todayTasksTotal) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-2 flex items-center justify-between">
            <span>Goal: {data.settings.dailyTaskGoal} tasks</span>
            <span className="text-violet-400 font-medium">
              {metrics.todayTasksTotal > 0
                ? `${Math.round((metrics.todayTasksCompleted / metrics.todayTasksTotal) * 100)}%`
                : '0%'}
            </span>
          </div>
        </div>

        {/* Current Focus Streak */}
        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300/80 dark:border-neutral-700/80 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400 mb-2">
            <span>Current Streak</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white font-mono">{metrics.focusStreak}</span>
            <span className="text-xs text-slate-500 dark:text-neutral-400">consecutive days</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-neutral-800/80 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-orange-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, metrics.focusStreak * 15)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-2 flex items-center justify-between">
            <span>Daily focus continuity</span>
            <span className="text-orange-400 font-medium">Active</span>
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Today's Tasks & Inline Quick Add */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks Container */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Today&apos;s Tasks</h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
                  {displayTasks.length} task{displayTasks.length === 1 ? '' : 's'} scheduled for today
                </p>
              </div>

              <button
                onClick={() => setActivePage('tasks')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition-colors"
              >
                <span>View all tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Task list */}
            {displayTasks.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-slate-200 dark:border-neutral-800 rounded-xl bg-slate-100/60 dark:bg-neutral-950/40">
                <CheckCircle2 className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-700 dark:text-neutral-300">All clear for today!</p>
                <p className="text-xs text-slate-400 dark:text-neutral-500 mt-1 max-w-sm mx-auto">
                  No tasks pending for today. Add a new task below or plan ahead in the Weekly Planner.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {displayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-start justify-between gap-3 p-3 rounded-xl border transition-all ${
                      task.completed
                        ? 'bg-slate-100/60 dark:bg-neutral-950/40 border-neutral-900/80 text-slate-400 dark:text-neutral-500'
                        : 'bg-slate-50/90 dark:bg-neutral-950/80 border-slate-200/80 dark:border-neutral-800/80 text-slate-800 dark:text-neutral-200 hover:border-slate-300/80 dark:border-neutral-700/80'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          task.completed
                            ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                            : 'border-slate-300 dark:border-neutral-700 hover:border-emerald-500 bg-white dark:bg-neutral-900'
                        }`}
                        aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium leading-snug break-words ${
                            task.completed ? 'line-through text-slate-400 dark:text-neutral-500' : 'text-slate-900 dark:text-neutral-100'
                          }`}
                        >
                          {task.title}
                        </div>
                        {task.description && (
                          <div className="text-xs text-slate-400 dark:text-neutral-500 mt-1 line-clamp-1">{task.description}</div>
                        )}

                        {/* Metadata row with zero-pill discipline */}
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-neutral-400 mt-2">
                          <span
                            className={
                              task.priority === 'High'
                                ? 'text-red-400 font-medium'
                                : task.priority === 'Medium'
                                ? 'text-amber-400'
                                : 'text-slate-500 dark:text-neutral-400'
                            }
                          >
                            {task.priority} Priority
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{task.category}</span>
                          {task.estimatedDuration && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{task.estimatedDuration}m</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 text-slate-500 dark:text-neutral-400 hover:text-red-400 rounded-lg hover:bg-white dark:bg-neutral-900 transition-colors shrink-0"
                      title="Delete task"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Inline Quick Add Task Form */}
            <form onSubmit={handleInlineAddTask} className="mt-4 pt-3 border-t border-slate-200/80 dark:border-neutral-800/80">
              <div className="text-xs font-semibold text-slate-700 dark:text-neutral-300 mb-2">Add task for today</div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Task title (e.g. Solve 3 DP problems on Skillrack)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
                />

                <div className="flex gap-2">
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                    className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-700 dark:text-neutral-300 focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>

                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(
                        e.target.value as 'Study' | 'Coding' | 'Academics' | 'Japanese' | 'Personal' | 'General'
                      )
                    }
                    className="px-2.5 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-700 dark:text-neutral-300 focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="Study">Study</option>
                    <option value="Coding">Coding</option>
                    <option value="Academics">Academics</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Personal">Personal</option>
                    <option value="General">General</option>
                  </select>

                  <button
                    type="submit"
                    disabled={!newTitle.trim()}
                    className="px-3.5 py-2 text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors disabled:opacity-50 shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Dedicated Streaks Section (Focus, Coding, and Japanese Study) */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Consistency & Discipline Streaks</h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mb-4">
              Real-time streaks derived from your session logs
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Focus Streak */}
              <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200/80 dark:border-neutral-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-neutral-400">Focus Streak</div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white font-mono">{metrics.focusStreak} days</div>
                  </div>
                </div>
                <button
                  onClick={() => setActivePage('focus')}
                  className="text-xs text-orange-400 hover:text-orange-300"
                >
                  Log
                </button>
              </div>

              {/* Coding Streak */}
              <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200/80 dark:border-neutral-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-neutral-400">Coding Streak</div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white font-mono">{metrics.codingStreak} days</div>
                  </div>
                </div>
                <button
                  onClick={() => setActivePage('skillrack')}
                  className="text-xs text-emerald-400 hover:text-emerald-300"
                >
                  Skillrack
                </button>
              </div>

              {/* Japanese Study Streak */}
              <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200/80 dark:border-neutral-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                    <Languages className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-neutral-400">Japanese Streak</div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white font-mono">{metrics.japaneseStreak} days</div>
                  </div>
                </div>
                <button
                  onClick={() => setActivePage('courses')}
                  className="text-xs text-cyan-400 hover:text-cyan-300"
                >
                  Practice
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Focus Timer Widget + Upcoming Deadlines + Weekly Progress */}
        <div className="space-y-6">
          {/* Focus Timer Quick Widget */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-neutral-900/90 to-neutral-950/90 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 font-mono">
                {mode === 'focus' ? 'Deep Work Session' : 'Rest Interval'}
              </span>
              <button
                onClick={() => setActivePage('focus')}
                className="text-xs text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
              >
                Expand
              </button>
            </div>

            <div className="text-center py-3">
              <div className="text-4xl lg:text-5xl font-mono font-bold text-slate-900 dark:text-white tracking-tight">
                {formatTime(timeLeft)}
              </div>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                {isRunning ? 'Session running · stay locked in' : 'Session paused · ready to begin'}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 mt-2">
              {isRunning ? (
                <button
                  onClick={pauseTimer}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 transition-colors"
                >
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause</span>
                </button>
              ) : (
                <button
                  onClick={startTimer}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-colors shadow-lg shadow-emerald-500/10"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Flow</span>
                </button>
              )}
            </div>
          </div>

          {/* Upcoming Deadlines & Exams */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-orange-400" />
                <span>Upcoming Exams & Deadlines</span>
              </h3>
              <button
                onClick={() => setActivePage('academics')}
                className="text-xs text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white"
              >
                View
              </button>
            </div>

            {upcomingExams.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-neutral-500 py-3 text-center">No upcoming exams scheduled.</p>
            ) : (
              <div className="space-y-2.5">
                {upcomingExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="p-3 rounded-xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200/80 dark:border-neutral-800/80 text-xs"
                  >
                    <div className="flex items-center justify-between font-medium text-slate-800 dark:text-neutral-200">
                      <span className="truncate pr-2">{exam.subjectName}</span>
                      <span className="font-mono text-orange-400 font-semibold shrink-0">
                        {getDaysLeft(exam.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-neutral-400 mt-1.5 text-[11px]">
                      <span>{exam.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{exam.time}</span>
                      <span aria-hidden="true">·</span>
                      <span>{exam.locationOrMode}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weekly Progress Overview */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">7-Day Completion Rate</h3>
              <span className="text-xs font-mono text-emerald-400 font-medium">{weeklyRate}%</span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-neutral-800/80 h-2 rounded-full overflow-hidden mb-2">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${weeklyRate}%` }}
              />
            </div>

            <div className="text-xs text-slate-500 dark:text-neutral-400 flex items-center justify-between">
              <span>Completed tasks</span>
              <span className="text-slate-800 dark:text-neutral-200 font-mono">
                {weeklyCompleted} / {weeklyTotal}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
