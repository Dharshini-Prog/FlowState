import React, { useMemo } from 'react';
import {
  BarChart3,
  Clock,
  CheckCircle2,
  Code2,
  BookOpen,
  Flame,
  Calendar,
  Languages,
} from 'lucide-react';
import { useData } from '../context/DataContext';

export const AnalyticsView: React.FC = () => {
  const { data, metrics } = useData();

  // Compute last 7 days metrics
  const last7DaysData = useMemo(() => {
    const days: Array<{
      dateStr: string;
      label: string;
      focusMins: number;
      tasksDone: number;
      codingProblems: number;
    }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });

      // Focus mins on this date
      const focusMins = data.focusSessions
        .filter((s) => s.completedAt.split('T')[0] === dateStr && s.mode === 'focus')
        .reduce((acc, s) => acc + s.durationMinutes, 0);

      // Tasks done on this date
      const tasksDone = data.tasks.filter((t) => t.dueDate === dateStr && t.completed).length;

      // Coding problems
      const codingProblems = data.codingLogs
        .filter((l) => l.date === dateStr)
        .reduce((acc, l) => acc + l.problemsSolved, 0);

      days.push({
        dateStr,
        label,
        focusMins,
        tasksDone,
        codingProblems,
      });
    }

    return days;
  }, [data.focusSessions, data.tasks, data.codingLogs]);

  // Max focus minutes for scaling the bar chart
  const maxFocus = Math.max(60, ...last7DaysData.map((d) => d.focusMins));
  const maxCoding = Math.max(5, ...last7DaysData.map((d) => d.codingProblems));

  // Category breakdown
  const categoryStats = useMemo(() => {
    const counts: Record<string, { total: number; completed: number }> = {};
    data.tasks.forEach((t) => {
      if (!counts[t.category]) counts[t.category] = { total: 0, completed: 0 };
      counts[t.category].total++;
      if (t.completed) counts[t.category].completed++;
    });
    return counts;
  }, [data.tasks]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Productivity & Learning Analytics</h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
          Real telemetry synthesized from your stored study records, focus timers, and course progress
        </p>
      </div>

      {/* Streaks and Summary Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
            <span>Focus Streak</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">{metrics.focusStreak} days</div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">Continuous daily work</div>
        </div>

        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
            <span>Coding Practice Streak</span>
            <Code2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">{metrics.codingStreak} days</div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">Problem solving momentum</div>
        </div>

        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
            <span>Total Logged Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {data.tasks.filter((t) => t.completed).length}{' '}
            <span className="text-xs text-slate-500 dark:text-neutral-400 font-sans">/ {data.tasks.length}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
            {data.tasks.length > 0
              ? `${Math.round((data.tasks.filter((t) => t.completed).length / data.tasks.length) * 100)}% overall completion`
              : 'No tasks logged'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
            <span>Japanese Study Streak</span>
            <Languages className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">{metrics.japaneseStreak} days</div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">Language practice continuity</div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Focus Minutes over Last 7 Days (Bar Chart) */}
        <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>Focus Minutes (Last 7 Days)</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-neutral-400 font-mono">
                {last7DaysData.reduce((acc, d) => acc + d.focusMins, 0)} total mins
              </span>
            </div>

            {/* Custom Bar Graph */}
            <div className="h-48 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-slate-200/80 dark:border-neutral-800/80">
              {last7DaysData.map((d) => {
                const heightPercent = maxFocus > 0 ? (d.focusMins / maxFocus) * 100 : 0;
                return (
                  <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] font-mono text-slate-500 dark:text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {d.focusMins}m
                    </span>
                    <div className="w-full bg-slate-50 dark:bg-neutral-950 rounded-t-lg h-36 flex items-end p-1">
                      <div
                        className="w-full rounded-md bg-gradient-to-t from-cyan-500 to-emerald-400 transition-all duration-500"
                        style={{ height: `${Math.max(4, heightPercent)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-3 text-center">
            Daily focus durations computed strictly from completed Pomodoro intervals.
          </div>
        </div>

        {/* Coding Problems Solved over Last 7 Days */}
        <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>Coding Problems Solved (Last 7 Days)</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-neutral-400 font-mono">
                {last7DaysData.reduce((acc, d) => acc + d.codingProblems, 0)} problems
              </span>
            </div>

            <div className="h-48 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-slate-200/80 dark:border-neutral-800/80">
              {last7DaysData.map((d) => {
                const heightPercent = maxCoding > 0 ? (d.codingProblems / maxCoding) * 100 : 0;
                return (
                  <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] font-mono text-slate-500 dark:text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {d.codingProblems}
                    </span>
                    <div className="w-full bg-slate-50 dark:bg-neutral-950 rounded-t-lg h-36 flex items-end p-1">
                      <div
                        className="w-full rounded-md bg-emerald-500 transition-all duration-500"
                        style={{ height: `${Math.max(4, heightPercent)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-3 text-center">
            Problems solved from Skillrack, LeetCode, and HackerRank sessions.
          </div>
        </div>
      </div>

      {/* Task Categories & Course Progress Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Category Distribution */}
        <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Task Completion by Category</h3>

          <div className="space-y-3">
            {Object.keys(categoryStats).length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 dark:text-neutral-500">
                No tasks created yet. Add tasks to see category distribution.
              </div>
            ) : (
              Object.entries(categoryStats).map(([cat, stat]) => {
                const pct = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 dark:text-neutral-300 font-medium">{cat}</span>
                      <span className="text-slate-500 dark:text-neutral-400 font-mono">
                        {stat.completed} / {stat.total} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-50 dark:bg-neutral-950 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Course Syllabus Progress */}
        <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Enrolled Course Progress</h3>

          <div className="space-y-3">
            {data.courses.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 dark:text-neutral-500">
                No college courses added yet. Add courses to track syllabus progress.
              </div>
            ) : (
              data.courses.map((course) => (
                <div key={course.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-800 dark:text-neutral-200 font-medium truncate max-w-[240px]">
                      {course.code} - {course.name}
                    </span>
                    <span className="text-slate-500 dark:text-neutral-400 font-mono">{course.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-50 dark:bg-neutral-950 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ backgroundColor: course.color || '#10b981', width: `${course.progress}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
