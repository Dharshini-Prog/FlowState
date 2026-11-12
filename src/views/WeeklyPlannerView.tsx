import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Plus,
  Check,
  Trash2,
  CalendarDays,
  Sparkles,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Priority, Task, TaskCategory } from '../types';

export const WeeklyPlannerView: React.FC = () => {
  const { data, addTask, toggleTask, deleteTask } = useData();

  // Current week offset: 0 is current week, -1 is last week, +1 is next week
  const [weekOffset, setWeekOffset] = useState<number>(0);

  // Per-day inline task input states (stored by date string YYYY-MM-DD)
  const [dayInputs, setDayInputs] = useState<Record<string, { title: string; priority: Priority; category: TaskCategory }>>({});

  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate the 7 days of the selected week (Monday through Sunday)
  const weekDays = useMemo(() => {
    const now = new Date();
    // Shift by weekOffset
    now.setDate(now.getDate() + weekOffset * 7);

    // Get current day of week (0 is Sunday, 1 is Monday, ..., 6 is Saturday)
    const currentDay = now.getDay();
    // Calculate difference to Monday (if Sunday (0), distance from last Monday is 6 days)
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;

    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMonday);

    const days: Array<{
      dateStr: string;
      dayName: string;
      monthAndDay: string;
      isToday: boolean;
      dateObj: Date;
    }> = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);

      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      const monthAndDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      days.push({
        dateStr,
        dayName,
        monthAndDay,
        isToday: dateStr === todayStr,
        dateObj: d,
      });
    }

    return days;
  }, [weekOffset, todayStr]);

  const weekRangeLabel = useMemo(() => {
    if (weekDays.length < 7) return '';
    const first = weekDays[0];
    const last = weekDays[6];
    return `${first.monthAndDay} – ${last.monthAndDay}, ${last.dateObj.getFullYear()}`;
  }, [weekDays]);

  const handleInputChange = (dateStr: string, field: 'title' | 'priority' | 'category', val: string) => {
    setDayInputs((prev) => ({
      ...prev,
      [dateStr]: {
        title: field === 'title' ? val : prev[dateStr]?.title || '',
        priority: field === 'priority' ? (val as Priority) : prev[dateStr]?.priority || 'Medium',
        category: field === 'category' ? (val as TaskCategory) : prev[dateStr]?.category || 'Study',
      },
    }));
  };

  const handleDayTaskSubmit = (e: React.FormEvent, dateStr: string) => {
    e.preventDefault();
    const current = dayInputs[dateStr];
    if (!current || !current.title.trim()) return;

    addTask({
      title: current.title.trim(),
      dueDate: dateStr,
      priority: current.priority || 'Medium',
      category: current.category || 'Study',
      completed: false,
    });

    // Clear input, keep form ready
    setDayInputs((prev) => ({
      ...prev,
      [dateStr]: {
        title: '',
        priority: current.priority || 'Medium',
        category: current.category || 'Study',
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Week Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Weekly Timetable</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            Horizontal study schedule for <span className="text-slate-800 dark:text-neutral-200 font-medium">{weekRangeLabel}</span>
          </p>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset((prev) => prev - 1)}
            className="p-2 rounded-xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:text-white hover:border-slate-300 dark:border-neutral-700 transition-colors"
            title="Previous Week"
            aria-label="Previous Week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => setWeekOffset(0)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              weekOffset === 0
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-slate-50 dark:bg-neutral-950 text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-neutral-800 hover:text-slate-900 dark:text-white'
            }`}
          >
            Current Week
          </button>

          <button
            onClick={() => setWeekOffset((prev) => prev + 1)}
            className="p-2 rounded-xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:text-white hover:border-slate-300 dark:border-neutral-700 transition-colors"
            title="Next Week"
            aria-label="Next Week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Seven Stacked Horizontal Day Rows */}
      <div className="space-y-4">
        {weekDays.map((day) => {
          // Tasks due on this day
          const dayTasks = data.tasks.filter((t) => t.dueDate === day.dateStr);
          const currentInput = dayInputs[day.dateStr] || {
            title: '',
            priority: 'Medium' as Priority,
            category: 'Study' as TaskCategory,
          };

          return (
            <div
              key={day.dateStr}
              className={`rounded-2xl border transition-all ${
                day.isToday
                  ? 'bg-white/95 dark:bg-neutral-900/90 border-emerald-500/40 shadow-lg shadow-emerald-950/20'
                  : 'bg-white/85 dark:bg-neutral-900/60 border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300/80 dark:border-neutral-700/80'
              }`}
            >
              <div className="flex flex-col md:flex-row items-stretch">
                {/* Left Section: Fixed-width Day Label */}
                <div
                  className={`w-full md:w-56 p-4 md:p-5 flex md:flex-col justify-between md:justify-center border-b md:border-b-0 md:border-r border-slate-200 dark:border-neutral-800/70 shrink-0 ${
                    day.isToday ? 'bg-emerald-950/20' : 'bg-slate-100/60 dark:bg-neutral-950/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-slate-900 dark:text-white">{day.dayName}</span>
                      {day.isToday && (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500 text-neutral-950 rounded-md">
                          Today
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">{day.monthAndDay}</div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-neutral-400 font-mono mt-1 md:mt-3">
                    {dayTasks.filter((t) => t.completed).length}/{dayTasks.length} Done
                  </div>
                </div>

                {/* Right Section: Task Cards and Inline Creation Bar */}
                <div className="flex-1 p-4 md:p-5 space-y-4">
                  {/* Existing Task Cards Arranged Horizontally with Wrap */}
                  {dayTasks.length === 0 ? (
                    <div className="py-2 text-xs text-slate-500 dark:text-neutral-400 italic">
                      No tasks scheduled for {day.dayName}. Add one below.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2.5">
                      {dayTasks.map((task) => (
                        <div
                          key={task.id}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs max-w-sm transition-all ${
                            task.completed
                              ? 'bg-slate-50/60 dark:bg-neutral-950/50 border-neutral-900 text-slate-400 dark:text-neutral-500 line-through'
                              : 'bg-white/90 dark:bg-neutral-950/90 border-slate-200 dark:border-neutral-800 text-slate-800 dark:text-neutral-200 hover:border-slate-300 dark:border-neutral-700'
                          }`}
                        >
                          <button
                            onClick={() => toggleTask(task.id)}
                            className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              task.completed
                                ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                                : 'border-slate-300 dark:border-neutral-700 hover:border-emerald-500 bg-white dark:bg-neutral-900'
                            }`}
                            aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                          >
                            {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                          </button>

                          <div className="truncate max-w-[200px]" title={task.title}>
                            <span className="font-medium">{task.title}</span>
                          </div>

                          {/* Priority dot / label */}
                          <span
                            className={`text-[10px] shrink-0 font-medium ${
                              task.priority === 'High'
                                ? 'text-red-400'
                                : task.priority === 'Medium'
                                ? 'text-amber-400'
                                : 'text-slate-500 dark:text-neutral-400'
                            }`}
                          >
                            {task.priority[0]}
                          </span>

                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-1 rounded text-slate-500 dark:text-neutral-400 hover:text-red-400 transition-colors shrink-0"
                            title="Delete task"
                            aria-label="Delete task"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline Task Creation Bar: Title input, Priority selector, Add button */}
                  <form
                    onSubmit={(e) => handleDayTaskSubmit(e, day.dateStr)}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-neutral-800/60"
                  >
                    <input
                      type="text"
                      placeholder={`Add task for ${day.dayName}...`}
                      value={currentInput.title}
                      onChange={(e) => handleInputChange(day.dateStr, 'title', e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-hidden focus:border-emerald-500"
                    />

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={currentInput.priority}
                        onChange={(e) => handleInputChange(day.dateStr, 'priority', e.target.value)}
                        className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-700 dark:text-neutral-300 focus:outline-hidden focus:border-emerald-500"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>

                      <select
                        value={currentInput.category}
                        onChange={(e) => handleInputChange(day.dateStr, 'category', e.target.value)}
                        className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-700 dark:text-neutral-300 focus:outline-hidden focus:border-emerald-500"
                      >
                        <option value="Study">Study</option>
                        <option value="Coding">Coding</option>
                        <option value="Academics">Academics</option>
                        <option value="Japanese">Japanese</option>
                        <option value="Personal">Personal</option>
                      </select>

                      <button
                        type="submit"
                        disabled={!currentInput.title.trim()}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors disabled:opacity-50 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Task</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
