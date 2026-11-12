import React, { useState } from 'react';
import {
  Code2,
  Flame,
  Plus,
  Trash2,
  Trophy,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useData } from '../context/DataContext';

export const SkillrackView: React.FC = () => {
  const { data, addCodingLog, deleteCodingLog, metrics } = useData();

  // Coding Practice Log Form state
  const [codingDate, setCodingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [platform, setPlatform] = useState<'Skillrack' | 'LeetCode' | 'HackerRank' | 'CodeChef' | 'Other'>('Skillrack');
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('C++');
  const [problemsSolved, setProblemsSolved] = useState('3');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [notes, setNotes] = useState('');

  const totalProblemsSolved = data.codingLogs.reduce((acc, l) => acc + l.problemsSolved, 0);
  const totalCodingMins = data.codingLogs.reduce((acc, l) => acc + l.durationMinutes, 0);
  const todayCodingProblems = data.codingLogs
    .filter((l) => l.date === metrics.todayDateStr)
    .reduce((acc, l) => acc + l.problemsSolved, 0);

  const handleAddCodingLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    addCodingLog({
      date: codingDate,
      platform,
      topic: topic.trim(),
      language,
      problemsSolved: parseInt(problemsSolved, 10) || 1,
      durationMinutes: parseInt(durationMinutes, 10) || 30,
      notes: notes.trim() || undefined,
    });

    setTopic('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Skillrack & Coding Station</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            Log daily Skillrack tests, algorithmic problem solving, and programming practice
          </p>
        </div>
      </div>

      <>
          {/* Coding Practice Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
              <div className="text-xs text-slate-500 dark:text-neutral-400">Total Problems Solved</div>
              <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">{totalProblemsSolved}</div>
              <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">Across all logged platforms</div>
            </div>

            <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
              <div className="text-xs text-slate-500 dark:text-neutral-400">Solved Today</div>
              <div className="text-3xl font-bold font-mono text-emerald-400 mt-1">{todayCodingProblems}</div>
              <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">Goal: {data.settings.dailyCodingGoal} problems</div>
            </div>

            <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
              <div className="text-xs text-slate-500 dark:text-neutral-400">Coding Streak</div>
              <div className="text-3xl font-bold font-mono text-orange-400 mt-1">{metrics.codingStreak}</div>
              <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">Consecutive active days</div>
            </div>

            <div className="p-4 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
              <div className="text-xs text-slate-500 dark:text-neutral-400">Total Practice Time</div>
              <div className="text-3xl font-bold font-mono text-cyan-400 mt-1">
                {Math.round((totalCodingMins / 60) * 10) / 10} <span className="text-xs font-sans">hrs</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">{totalCodingMins} logged minutes</div>
            </div>
          </div>

          {/* Practice Session Entry Form */}
          <div className="p-5 rounded-2xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
                Log Completed Coding Practice
              </h3>
              <span className="text-[11px] text-slate-500 dark:text-neutral-400">
                Manual independent record · No external sync required
              </span>
            </div>

            <form onSubmit={handleAddCodingLog} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Date</label>
                  <input
                    type="date"
                    value={codingDate}
                    onChange={(e) => setCodingDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Platform</label>
                  <select
                    value={platform}
                    onChange={(e) =>
                      setPlatform(e.target.value as 'Skillrack' | 'LeetCode' | 'HackerRank' | 'CodeChef' | 'Other')
                    }
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="Skillrack">Skillrack Daily Challenge</option>
                    <option value="LeetCode">LeetCode</option>
                    <option value="HackerRank">HackerRank</option>
                    <option value="CodeChef">CodeChef</option>
                    <option value="Other">Other Lab Sheet</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Topic / Problem Set</label>
                  <input
                    type="text"
                    placeholder="e.g. Dynamic Programming (Coin Change)"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="C++">C++</option>
                    <option value="Java">Java</option>
                    <option value="Python">Python</option>
                    <option value="C">C</option>
                    <option value="SQL">SQL</option>
                    <option value="JavaScript">JavaScript</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Solved</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={problemsSolved}
                    onChange={(e) => setProblemsSolved(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-3">
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Duration (minutes)</label>
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div className="md:col-span-7">
                  <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Notes / Approach Details</label>
                  <input
                    type="text"
                    placeholder="e.g. Optimized from O(N^2) to O(N log N) using binary search."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div className="md:col-span-2 flex items-end">
                  <button
                    type="submit"
                    disabled={!topic.trim()}
                    className="w-full py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Log Practice</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Coding Practice History */}
          <div className="p-5 rounded-2xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Practice History</h3>
              <span className="text-xs text-slate-500 dark:text-neutral-400">{data.codingLogs.length} logs recorded</span>
            </div>

            {data.codingLogs.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-neutral-500 py-6 text-center">
                No coding sessions logged yet. Record your daily challenges above!
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.codingLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-neutral-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 mt-1 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800 dark:text-neutral-200 truncate">{log.topic}</span>
                          <span className="text-[11px] text-emerald-400 font-mono">
                            {log.problemsSolved} problem{log.problemsSolved > 1 ? 's' : ''}
                          </span>
                        </div>
                        {log.notes && (
                          <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5 line-clamp-1">{log.notes}</p>
                        )}
                        <div className="flex items-center gap-2 text-slate-500 dark:text-neutral-400 text-[11px] mt-1.5">
                          <span>{log.platform}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{log.language}</span>
                          <span aria-hidden="true">·</span>
                          <span>{log.durationMinutes} mins</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{log.date}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteCodingLog(log.id)}
                      className="p-1.5 text-slate-500 dark:text-neutral-400 hover:text-red-400 rounded-lg hover:bg-white dark:bg-neutral-900 transition-colors shrink-0"
                      title="Delete log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
    </div>
  );
};
