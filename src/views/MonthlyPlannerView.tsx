import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  CheckCircle2,
  Trash2,
  Target,
  Check,
  X,
  Edit2,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Priority, TaskCategory } from '../types';

export const MonthlyPlannerView: React.FC = () => {
  const {
    data,
    addTask,
    toggleTask,
    deleteTask,
    addMonthlyGoal,
    toggleMonthlyGoal,
    deleteMonthlyGoal,
  } = useData();

  // Active view date: year and month
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => new Date().toISOString().split('T')[0]);

  // Inline new task for selected date
  const [selectedDateTaskTitle, setSelectedDateTaskTitle] = useState('');
  const [selectedDatePriority, setSelectedDatePriority] = useState<Priority>('Medium');
  const [selectedDateCategory, setSelectedDateCategory] = useState<TaskCategory>('Study');

  // New goal input
  const [newGoalText, setNewGoalText] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const yearMonthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
  const todayStr = new Date().toISOString().split('T')[0];

  // Calendar generation logic
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sunday
    const totalDays = lastDayOfMonth.getDate();

    const days: Array<{
      dayNum: number;
      dateStr: string;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
    }> = [];

    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const pDay = prevMonthLastDay - i;
      const prevDate = new Date(year, month - 1, pDay);
      const dStr = prevDate.toISOString().split('T')[0];
      days.push({
        dayNum: pDay,
        dateStr: dStr,
        isCurrentMonth: false,
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDateStr,
      });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const cur = new Date(year, month, day);
      const dStr = cur.toISOString().split('T')[0];
      days.push({
        dayNum: day,
        dateStr: dStr,
        isCurrentMonth: true,
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDateStr,
      });
    }

    // Next month padding to complete 35 or 42 grid cells
    const remainingCells = (7 - (days.length % 7)) % 7;
    for (let day = 1; day <= remainingCells; day++) {
      const nextDate = new Date(year, month + 1, day);
      const dStr = nextDate.toISOString().split('T')[0];
      days.push({
        dayNum: day,
        dateStr: dStr,
        isCurrentMonth: false,
        isToday: dStr === todayStr,
        isSelected: dStr === selectedDateStr,
      });
    }

    return days;
  }, [year, month, selectedDateStr, todayStr]);

  // Tasks due this month
  const monthTasks = data.tasks.filter((t) => t.dueDate.startsWith(yearMonthStr));
  const monthCompletedTasks = monthTasks.filter((t) => t.completed);
  const monthlyCompletionRate = monthTasks.length > 0
    ? Math.round((monthCompletedTasks.length / monthTasks.length) * 100)
    : 0;

  // Selected date tasks
  const selectedDayTasks = data.tasks.filter((t) => t.dueDate === selectedDateStr);

  // Month goals
  const activeMonthGoals = data.monthlyGoals.filter((g) => g.month === yearMonthStr);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleTodayJump = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDateStr(now.toISOString().split('T')[0]);
  };

  const handleAddSelectedDateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDateTaskTitle.trim()) return;

    addTask({
      title: selectedDateTaskTitle.trim(),
      dueDate: selectedDateStr,
      priority: selectedDatePriority,
      category: selectedDateCategory,
      completed: false,
    });

    setSelectedDateTaskTitle('');
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;

    addMonthlyGoal(yearMonthStr, newGoalText.trim());
    setNewGoalText('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Month Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{monthName}</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            {monthTasks.length} tasks scheduled · {monthCompletedTasks.length} completed ({monthlyCompletionRate}%)
          </p>
        </div>

        {/* Navigation & Jump to Today */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:text-white transition-colors"
            title="Previous Month"
            aria-label="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={handleTodayJump}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:text-white transition-colors"
          >
            Today
          </button>

          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:text-white transition-colors"
            title="Next Month"
            aria-label="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Left Calendar (2 cols), Right Details & Goals (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1 text-xs font-semibold text-slate-500 dark:text-neutral-400">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((day) => {
              const dayTasks = data.tasks.filter((t) => t.dueDate === day.dateStr);
              const hasHighPriority = dayTasks.some((t) => t.priority === 'High' && !t.completed);

              return (
                <button
                  key={day.dateStr}
                  onClick={() => setSelectedDateStr(day.dateStr)}
                  className={`min-h-[70px] md:min-h-[85px] p-2 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    day.isSelected
                      ? 'bg-slate-100 dark:bg-neutral-800/90 border-emerald-500 shadow-sm'
                      : day.isToday
                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                      : day.isCurrentMonth
                      ? 'bg-slate-50/70 dark:bg-neutral-950/60 border-slate-200/80 dark:border-neutral-800/80 hover:border-slate-300 dark:border-neutral-700'
                      : 'bg-slate-50 dark:bg-neutral-950/20 border-neutral-900/50 text-slate-500 dark:text-neutral-400 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-semibold font-mono ${
                        day.isToday ? 'text-emerald-400' : day.isCurrentMonth ? 'text-slate-800 dark:text-neutral-200' : 'text-slate-500 dark:text-neutral-400'
                      }`}
                    >
                      {day.dayNum}
                    </span>

                    {hasHighPriority && (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" title="High priority pending task" />
                    )}
                  </div>

                  {/* Day task preview dots/counts */}
                  {dayTasks.length > 0 && (
                    <div className="mt-1">
                      <div className="text-[10px] text-slate-500 dark:text-neutral-400 font-medium truncate">
                        {dayTasks.filter((t) => t.completed).length}/{dayTasks.length} Done
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        {dayTasks.slice(0, 3).map((t) => (
                          <span
                            key={t.id}
                            className={`w-1.5 h-1.5 rounded-full ${
                              t.completed
                                ? 'bg-neutral-600'
                                : t.priority === 'High'
                                ? 'bg-red-400'
                                : t.priority === 'Medium'
                                ? 'bg-amber-400'
                                : 'bg-cyan-400'
                            }`}
                          />
                        ))}
                        {dayTasks.length > 3 && (
                          <span className="text-[9px] text-slate-400 dark:text-neutral-500 font-mono">+{dayTasks.length - 3}</span>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Section: Selected Day Tasks & Monthly Goals */}
        <div className="space-y-6">
          {/* Selected Day Details & Inline Add */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/80 dark:border-neutral-800/80">
              <div>
                <span className="text-xs text-slate-500 dark:text-neutral-400 font-medium">Selected Date</span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {new Date(selectedDateStr + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                  {selectedDateStr === todayStr && (
                    <span className="ml-2 text-[10px] text-emerald-400 font-medium uppercase font-mono">Today</span>
                  )}
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-neutral-400 font-mono">
                {selectedDayTasks.filter((t) => t.completed).length}/{selectedDayTasks.length} Completed
              </span>
            </div>

            {/* Tasks on this selected date */}
            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-neutral-500 py-3 text-center">No tasks on this date.</p>
            ) : (
              <div className="space-y-2 mb-4 max-h-56 overflow-y-auto pr-1">
                {selectedDayTasks.map((t) => (
                  <div
                    key={t.id}
                    className={`flex items-start justify-between gap-2 p-2.5 rounded-xl border text-xs ${
                      t.completed ? 'bg-slate-100/60 dark:bg-neutral-950/40 border-neutral-900 text-slate-400 dark:text-neutral-500' : 'bg-slate-50/90 dark:bg-neutral-950/80 border-slate-200 dark:border-neutral-800 text-slate-800 dark:text-neutral-200'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <button
                        onClick={() => toggleTask(t.id)}
                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                          t.completed ? 'bg-emerald-500 border-emerald-500 text-neutral-950' : 'border-slate-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                        }`}
                      >
                        {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                      <span className={`truncate font-medium ${t.completed ? 'line-through text-slate-400 dark:text-neutral-500' : ''}`}>
                        {t.title}
                      </span>
                    </div>

                    <button
                      onClick={() => deleteTask(t.id)}
                      className="p-1 text-slate-500 dark:text-neutral-400 hover:text-red-400 rounded transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Inline task creation for selected date */}
            <form onSubmit={handleAddSelectedDateTask} className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-neutral-800/80">
              <input
                type="text"
                placeholder="Add task for this date..."
                value={selectedDateTaskTitle}
                onChange={(e) => setSelectedDateTaskTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-hidden focus:border-emerald-500"
              />

              <div className="flex gap-2">
                <select
                  value={selectedDatePriority}
                  onChange={(e) => setSelectedDatePriority(e.target.value as Priority)}
                  className="w-1/2 px-2 py-1 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-700 dark:text-neutral-300 focus:outline-hidden"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>

                <button
                  type="submit"
                  disabled={!selectedDateTaskTitle.trim()}
                  className="w-1/2 px-3 py-1 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors disabled:opacity-50"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>

          {/* Monthly Goals */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" />
                <span>Monthly Goals</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-neutral-400 font-mono">
                {activeMonthGoals.filter((g) => g.completed).length}/{activeMonthGoals.length}
              </span>
            </div>

            {activeMonthGoals.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-neutral-500 py-3 text-center">No goals set for this month yet.</p>
            ) : (
              <div className="space-y-2 mb-3 max-h-48 overflow-y-auto pr-1">
                {activeMonthGoals.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800 text-xs"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <button
                        onClick={() => toggleMonthlyGoal(g.id)}
                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                          g.completed ? 'bg-cyan-500 border-cyan-500 text-neutral-950' : 'border-slate-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                        }`}
                      >
                        {g.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                      <span className={`text-slate-800 dark:text-neutral-200 ${g.completed ? 'line-through text-slate-400 dark:text-neutral-500' : ''}`}>
                        {g.text}
                      </span>
                    </div>

                    <button
                      onClick={() => deleteMonthlyGoal(g.id)}
                      className="p-1 text-slate-500 dark:text-neutral-400 hover:text-red-400 rounded shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add monthly goal form */}
            <form onSubmit={handleAddGoal} className="flex gap-2 pt-2 border-t border-slate-200/80 dark:border-neutral-800/80">
              <input
                type="text"
                placeholder="New monthly target..."
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-hidden focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={!newGoalText.trim()}
                className="px-3 py-1.5 text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-neutral-950 rounded-xl transition-colors disabled:opacity-50 shrink-0"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
