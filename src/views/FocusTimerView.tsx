import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus, CheckCircle2, BookOpen, Clock, History } from 'lucide-react';
import { useFocusTimer } from '../context/FocusTimerContext';
import { useData } from '../context/DataContext';
import { TimerMode } from '../types';

export const FocusTimerView: React.FC = () => {
  const {
    mode,
    timeLeft,
    totalDuration,
    isRunning,
    activeTaskId,
    activeTaskTitle,
    startTimer,
    pauseTimer,
    resetTimer,
    setMode,
    setCustomDuration,
    associateTask,
    formatTime,
  } = useFocusTimer();

  const { data } = useData();

  // Custom minute input state
  const [customMinutesInput, setCustomMinutesInput] = useState('');

  // Uncompleted tasks for association
  const pendingTasks = data.tasks.filter((t) => !t.completed);

  // Focus sessions history
  const recentSessions = data.focusSessions.slice(0, 10);
  const totalFocusMinutesLogged = data.focusSessions
    .filter((s) => s.mode === 'focus')
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  // Calculate circular progress for SVG
  const progressPercent = totalDuration > 0 ? (totalDuration - timeLeft) / totalDuration : 0;
  const radius = 130;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progressPercent * circumference;

  const handleCustomDurationApply = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customMinutesInput, 10);
    if (!isNaN(val) && val > 0 && val <= 180) {
      setCustomDuration(val);
      setCustomMinutesInput('');
    }
  };

  const handleAdjustTime = (deltaSeconds: number) => {
    if (isRunning) return;
    const currentMins = Math.round(totalDuration / 60);
    const newMins = Math.max(1, currentMins + Math.round(deltaSeconds / 60));
    setCustomDuration(newMins);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top statistics overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <div className="text-xs text-slate-500 dark:text-neutral-400">Total Focus Time Logged</div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {totalFocusMinutesLogged} <span className="text-xs text-slate-500 dark:text-neutral-400 font-sans">mins</span>
          </div>
          <div className="text-[11px] text-emerald-400 mt-1 font-mono">
            ≈ {Math.round((totalFocusMinutesLogged / 60) * 10) / 10} hours
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <div className="text-xs text-slate-500 dark:text-neutral-400">Completed Sessions</div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {data.focusSessions.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
            {data.focusSessions.filter((s) => s.mode === 'focus').length} focus intervals
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <div className="text-xs text-slate-500 dark:text-neutral-400">Active Mode</div>
          <div className="text-2xl font-bold text-emerald-400 capitalize mt-1">
            {mode === 'focus' ? 'Deep Work' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
            {Math.round(totalDuration / 60)} minute interval
          </div>
        </div>
      </div>

      {/* Main Focus Console Card */}
      <div className="p-6 md:p-8 rounded-3xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80 flex flex-col items-center">
        {/* Mode Selector Segmented Tabs (Functional Buttons) */}
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-50/90 dark:bg-neutral-950/80 rounded-2xl border border-slate-200/80 dark:border-neutral-800/80 mb-6">
          <button
            onClick={() => setMode('focus')}
            className={`px-4 py-2 text-xs font-medium rounded-xl transition-all ${
              mode === 'focus'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white'
            }`}
          >
            Focus (25m)
          </button>
          <button
            onClick={() => setMode('shortBreak')}
            className={`px-4 py-2 text-xs font-medium rounded-xl transition-all ${
              mode === 'shortBreak'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white'
            }`}
          >
            Short Break (5m)
          </button>
          <button
            onClick={() => setMode('longBreak')}
            className={`px-4 py-2 text-xs font-medium rounded-xl transition-all ${
              mode === 'longBreak'
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white'
            }`}
          >
            Long Break (15m)
          </button>
        </div>

        {/* Circular Progress & Big Timer Display */}
        <div className="relative flex items-center justify-center my-4">
          <svg className="w-72 h-72 md:w-80 md:h-80 -rotate-90">
            {/* Background Track */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              className="stroke-neutral-800/60"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Animated Progress Arc */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              className={`transition-all duration-300 ${
                mode === 'focus'
                  ? 'stroke-emerald-400'
                  : mode === 'shortBreak'
                  ? 'stroke-cyan-400'
                  : 'stroke-violet-400'
              }`}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Centered Numbers */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            <div className="text-5xl md:text-6xl font-bold font-mono text-slate-900 dark:text-white tracking-tight">
              {formatTime(timeLeft)}
            </div>
            <div className="text-xs text-slate-500 dark:text-neutral-400 mt-2 font-medium">
              {isRunning ? 'Flow active' : 'Paused'}
            </div>
            {activeTaskTitle && (
              <div className="text-xs text-emerald-400/90 mt-1 max-w-[200px] truncate">
                {activeTaskTitle}
              </div>
            )}
          </div>
        </div>

        {/* Quick adjustments +/- 5 minutes */}
        {!isRunning && (
          <div className="flex items-center gap-3 my-2 text-xs text-slate-500 dark:text-neutral-400">
            <button
              onClick={() => handleAdjustTime(-300)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 hover:text-slate-900 dark:text-white hover:border-slate-300 dark:border-neutral-700 transition-colors"
            >
              <Minus className="w-3 h-3" /> 5 min
            </button>
            <span className="text-[11px] text-slate-500 dark:text-neutral-400">Adjust Duration</span>
            <button
              onClick={() => handleAdjustTime(300)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 hover:text-slate-900 dark:text-white hover:border-slate-300 dark:border-neutral-700 transition-colors"
            >
              <Plus className="w-3 h-3" /> 5 min
            </button>
          </div>
        )}

        {/* Primary Controls */}
        <div className="flex items-center gap-4 mt-6">
          <button
            onClick={resetTimer}
            className="p-3 rounded-2xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white hover:border-slate-300 dark:border-neutral-700 transition-colors"
            title="Reset timer"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {isRunning ? (
            <button
              onClick={pauseTimer}
              className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-semibold bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 transition-all shadow-lg"
            >
              <Pause className="w-5 h-5 fill-current" />
              <span>Pause Focus</span>
            </button>
          ) : (
            <button
              onClick={startTimer}
              className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 transition-all shadow-lg shadow-emerald-500/20"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Start Flow Session</span>
            </button>
          )}
        </div>

        {/* Task association dropdown */}
        <div className="mt-8 w-full max-w-md pt-6 border-t border-slate-200/80 dark:border-neutral-800/80">
          <label className="block text-xs font-medium text-slate-700 dark:text-neutral-300 mb-1.5 text-center">
            Associate this session with a task (optional)
          </label>
          <select
            value={activeTaskId || ''}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) {
                associateTask(null, null);
              } else {
                const found = pendingTasks.find((t) => t.id === val);
                associateTask(val, found ? found.title : null);
              }
            }}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 focus:outline-hidden focus:border-emerald-500"
          >
            <option value="">No task association (General Focus)</option>
            {pendingTasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title} ({task.priority} · {task.category})
              </option>
            ))}
          </select>
        </div>

        {/* Custom duration input */}
        <form onSubmit={handleCustomDurationApply} className="mt-4 flex items-center gap-2">
          <input
            type="number"
            min="1"
            max="180"
            placeholder="Custom mins (1-180)"
            value={customMinutesInput}
            onChange={(e) => setCustomMinutesInput(e.target.value)}
            className="w-40 px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-800 dark:text-neutral-200 placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={!customMinutesInput}
            className="px-3 py-1.5 text-xs bg-slate-100 dark:bg-neutral-800 hover:bg-neutral-700 text-slate-800 dark:text-neutral-200 rounded-xl disabled:opacity-50 transition-colors"
          >
            Set Duration
          </button>
        </form>
      </div>

      {/* Focus History Log */}
      <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Completed Sessions</h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{recentSessions.length} logged</span>
        </div>

        {recentSessions.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-neutral-500 py-6 text-center">
            No focus sessions logged yet. Complete your first Pomodoro interval above!
          </p>
        ) : (
          <div className="divide-y divide-neutral-800/60">
            {recentSessions.map((session) => (
              <div key={session.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <div>
                    <div className="font-medium text-slate-800 dark:text-neutral-200">
                      {session.taskTitle || session.subjectOrCourse || 'Deep Focus Session'}
                    </div>
                    <div className="text-slate-500 dark:text-neutral-400 text-[11px] mt-0.5">
                      {new Date(session.completedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>

                <div className="font-mono text-emerald-400 font-medium">
                  +{session.durationMinutes} mins
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
