import React, { useState, useEffect } from 'react';
import {
  Settings,
  GraduationCap,
  Info,
  Sun,
  Moon,
  Monitor,
  Bell,
  Clock,
  Target,
  Sparkles,
  AlertTriangle,
  User,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { GradeBoundary } from '../types';
import { validateGradeBoundaries } from '../utils/academicCalculations';

export const SettingsView: React.FC = () => {
  const {
    data,
    updateSettings,
    updateAcademicSettings,
    updateNotificationPreferences,
  } = useData();

  const { user, profile, updateProfile, signOut } = useAuth();

  // Profile fields state
  const [displayName, setDisplayName] = useState(profile?.displayName || data.settings.displayName || '');
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [collegeName, setCollegeName] = useState(profile?.collegeName || '');
  const [degree, setDegree] = useState(profile?.degree || '');
  const [currentSemester, setCurrentSemester] = useState(String(profile?.currentSemester || 1));
  const [totalSemesters, setTotalSemesters] = useState(String(profile?.totalSemesters || 8));
  const [profileSaved, setProfileSaved] = useState(false);

  // Productivity fields
  const [defaultFocusDuration, setDefaultFocusDuration] = useState(data.settings.defaultFocusDuration);
  const [defaultShortBreak, setDefaultShortBreak] = useState(data.settings.defaultShortBreak);
  const [defaultLongBreak, setDefaultLongBreak] = useState(data.settings.defaultLongBreak);
  const [dailyTaskGoal, setDailyTaskGoal] = useState(data.settings.dailyTaskGoal);
  const [dailyCodingGoal, setDailyCodingGoal] = useState(data.settings.dailyCodingGoal);
  const [targetCGPA, setTargetCGPA] = useState(data.settings.targetCGPA);
  const [learningGoalMins, setLearningGoalMins] = useState(45);

  // Grade boundaries local edit state
  const [gradeBoundaries, setGradeBoundaries] = useState<GradeBoundary[]>(
    data.settings.academicSettings.gradeBoundaries
  );
  const [boundaryValidation, setBoundaryValidation] = useState<{ valid: boolean; error?: string }>({
    valid: true,
  });
  const [gradingSaved, setGradingSaved] = useState(false);

  // Keep in sync if profile updates
  useEffect(() => {
    if (profile) {
      if (profile.displayName) setDisplayName(profile.displayName);
      if (profile.fullName) setFullName(profile.fullName);
      if (profile.collegeName) setCollegeName(profile.collegeName);
      if (profile.degree) setDegree(profile.degree);
      if (profile.currentSemester) setCurrentSemester(String(profile.currentSemester));
      if (profile.totalSemesters) setTotalSemesters(String(profile.totalSemesters));
    }
  }, [profile]);

  // Save profile & academic identity
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDisplay = displayName.trim() || 'Scholar';
    const cleanFull = fullName.trim() || cleanDisplay;

    // Update Auth Profile
    await updateProfile({
      displayName: cleanDisplay,
      fullName: cleanFull,
      collegeName: collegeName.trim() || undefined,
      degree: degree.trim() || undefined,
      currentSemester: parseInt(currentSemester, 10) || 1,
      totalSemesters: parseInt(totalSemesters, 10) || 8,
      targetCgpa: Number(targetCGPA) || 8.5,
    });

    // Update DataContext settings
    updateSettings({
      displayName: cleanDisplay,
      targetCGPA: Number(targetCGPA) || 8.5,
      defaultFocusDuration: Number(defaultFocusDuration) || 25,
      defaultShortBreak: Number(defaultShortBreak) || 5,
      defaultLongBreak: Number(defaultLongBreak) || 15,
      dailyTaskGoal: Number(dailyTaskGoal) || 5,
      dailyCodingGoal: Number(dailyCodingGoal) || 3,
    });

    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  // Grade boundaries handler
  const handleBoundaryChange = (index: number, field: keyof GradeBoundary, val: string | number) => {
    const updated = [...gradeBoundaries];
    updated[index] = {
      ...updated[index],
      [field]: typeof val === 'string' && field !== 'grade' && field !== 'description' ? parseFloat(val) || 0 : val,
    };
    setGradeBoundaries(updated);

    const valResult = validateGradeBoundaries(updated);
    setBoundaryValidation(valResult);
  };

  const handleSaveGrading = () => {
    const valResult = validateGradeBoundaries(gradeBoundaries);
    if (!valResult.valid) {
      setBoundaryValidation(valResult);
      return;
    }
    updateAcademicSettings({
      gradeBoundaries,
    });
    setBoundaryValidation({ valid: true });
    setGradingSaved(true);
    setTimeout(() => setGradingSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl bg-white/90 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Settings & Preferences</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Personalize your account identity, target goals, Pomodoro intervals, and academic grading rules
          </p>
        </div>

        {user && (
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 transition-all self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        )}
      </div>

      {/* User Profile & Account Identity */}
      <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
              {profile?.avatarEmoji || '🚀'}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">User Profile & Account</h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                {user ? user.email : 'Local Profile Session'}
              </p>
            </div>
          </div>

          {profileSaved && (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Saved</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Display Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
              />
              <span className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5 block">
                Shown in the top dashboard greeting banner.
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Alex Morgan"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">College / University</label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g. College of Engineering"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Degree & Major</label>
              <input
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="e.g. B.Tech Computer Science"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Current Semester</label>
              <select
                value={currentSemester}
                onChange={(e) => setCurrentSemester(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Total Semesters</label>
              <select
                value={totalSemesters}
                onChange={(e) => setTotalSemesters(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
              >
                {[2, 4, 6, 8, 10].map((s) => (
                  <option key={s} value={s}>{s} Semesters</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Target CGPA (out of 10.0)</label>
              <input
                type="number"
                step="0.05"
                min="5"
                max="10"
                value={targetCGPA}
                onChange={(e) => setTargetCGPA(parseFloat(e.target.value) || 8.5)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-900 dark:text-white rounded-xl transition-all shadow-md cursor-pointer"
            >
              Save Profile & Identity
            </button>
          </div>
        </form>
      </div>

      {/* Focus & Productivity Goals */}
      <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-500" />
            <span>Focus Timer & Daily Goals</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            Set default Pomodoro intervals and target tasks for your day.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Focus Duration (mins)</label>
            <input
              type="number"
              min="10"
              max="120"
              value={defaultFocusDuration}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10) || 25;
                setDefaultFocusDuration(val);
                updateSettings({ defaultFocusDuration: val });
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Short Break (mins)</label>
            <input
              type="number"
              min="3"
              max="30"
              value={defaultShortBreak}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10) || 5;
                setDefaultShortBreak(val);
                updateSettings({ defaultShortBreak: val });
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Long Break (mins)</label>
            <input
              type="number"
              min="10"
              max="60"
              value={defaultLongBreak}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10) || 15;
                setDefaultLongBreak(val);
                updateSettings({ defaultLongBreak: val });
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Daily Task Goal</label>
            <input
              type="number"
              min="1"
              max="30"
              value={dailyTaskGoal}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10) || 5;
                setDailyTaskGoal(val);
                updateSettings({ dailyTaskGoal: val });
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Daily Coding Goal (problems)</label>
            <input
              type="number"
              min="1"
              max="20"
              value={dailyCodingGoal}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10) || 3;
                setDailyCodingGoal(val);
                updateSettings({ dailyCodingGoal: val });
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Personal Learning Goal (mins)</label>
            <input
              type="number"
              min="10"
              max="180"
              value={learningGoalMins}
              onChange={(e) => setLearningGoalMins(parseInt(e.target.value, 10) || 45)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>
      </div>

      {/* University Academic Grading Configuration */}
      <div className="p-6 rounded-3xl bg-white/85 dark:bg-neutral-900/60 border border-slate-200/80 dark:border-neutral-800/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-violet-500" />
              <span>University Grading Scale & Grade Points Configuration</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              Configurable mark boundaries and numerical grade point values per university regulations.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {gradingSaved && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Applied</span>
              </span>
            )}
            <button
              onClick={handleSaveGrading}
              className="px-4 py-2 text-xs font-bold bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Apply Grading Rules
            </button>
          </div>
        </div>

        {!boundaryValidation.valid && (
          <div className="p-3 rounded-xl bg-red-950/50 border border-red-800 text-xs text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{boundaryValidation.error}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-neutral-800 text-slate-500 dark:text-neutral-400">
                <th className="py-2 px-3">Grade</th>
                <th className="py-2 px-3">Min Mark</th>
                <th className="py-2 px-3">Max Mark</th>
                <th className="py-2 px-3">Grade Points</th>
                <th className="py-2 px-3">Status / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {gradeBoundaries.map((b, idx) => (
                <tr key={b.grade} className="hover:bg-slate-100/60 dark:bg-neutral-950/40">
                  <td className="py-2 px-3 font-mono font-bold text-slate-900 dark:text-white">{b.grade}</td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={b.min}
                      onChange={(e) => handleBoundaryChange(idx, 'min', e.target.value)}
                      className="w-20 px-2 py-1 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded font-mono text-slate-900 dark:text-white text-xs"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={b.max}
                      onChange={(e) => handleBoundaryChange(idx, 'max', e.target.value)}
                      className="w-20 px-2 py-1 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded font-mono text-slate-900 dark:text-white text-xs"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="10"
                      value={b.gradePoint}
                      onChange={(e) => handleBoundaryChange(idx, 'gradePoint', e.target.value)}
                      className="w-16 px-2 py-1 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded font-mono text-emerald-500 font-bold text-xs"
                    />
                  </td>
                  <td className="py-2 px-3 text-slate-500 dark:text-neutral-400">{b.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-neutral-950/80 border border-slate-200 dark:border-neutral-800 text-[11px] text-slate-500 dark:text-neutral-400 flex items-start gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            Each mark (0-100) maps to exactly one grade range. Grade <span className="text-red-400 font-mono font-bold">U</span> represents Fail / Reappearance required under the university rules.
          </div>
        </div>
      </div>

      {/* Appearance & Theme Selection */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800/80 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-500" />
            <span>Appearance & Theme</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            Choose between bright Light Mode, midnight Dark Mode, or System Default.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'light', label: 'Light Mode', desc: 'Playful & colourful pastels', icon: Sun },
            { id: 'dark', label: 'Dark Mode', desc: 'Futuristic & deep charcoal', icon: Moon },
            { id: 'system', label: 'System Default', desc: 'Follows operating system', icon: Monitor },
          ].map((opt) => {
            const Icon = opt.icon;
            const isSelected =
              data.settings.theme === opt.id ||
              (opt.id === 'dark' &&
                (data.settings.theme === 'dark-default' ||
                  data.settings.theme === 'oled' ||
                  data.settings.theme === 'charcoal'));
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateSettings({ theme: opt.id as 'light' | 'dark' | 'system' })}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-500 text-slate-900 dark:text-white shadow-sm'
                    : 'bg-slate-50 dark:bg-neutral-950/60 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400 hover:border-slate-300 dark:hover:border-neutral-700'
                }`}
              >
                <Icon className={`w-5 h-5 ${isSelected ? 'text-emerald-500' : ''}`} />
                <div>
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[11px] opacity-75">{opt.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications & Reminders */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-cyan-500" />
              <span>Notifications & Reminders</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              Configure custom reminder times for tasks, courses, streaks, and daily rewards.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              if ('Notification' in window && Notification.permission === 'default') {
                const perm = await Notification.requestPermission();
                updateNotificationPreferences({ enabled: perm === 'granted' });
              } else {
                updateNotificationPreferences({ enabled: !data.notifications?.enabled });
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              data.notifications?.enabled
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40'
                : 'bg-slate-100 dark:bg-neutral-950 text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-neutral-800'
            }`}
          >
            {data.notifications?.enabled ? 'Reminders Enabled ✓' : 'Enable Browser Reminders'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Daily Task Reminder</label>
            <input
              type="time"
              value={data.notifications?.dailyTaskReminderTime || '09:00'}
              onChange={(e) => updateNotificationPreferences({ dailyTaskReminderTime: e.target.value })}
              className="w-full px-3 py-1.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Course Learning Reminder</label>
            <input
              type="time"
              value={data.notifications?.courseReminderTime || '19:00'}
              onChange={(e) => updateNotificationPreferences({ courseReminderTime: e.target.value })}
              className="w-full px-3 py-1.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-500 dark:text-neutral-400 block mb-1">Streak Protection Alert</label>
            <input
              type="time"
              value={data.notifications?.streakReminderTime || '21:00'}
              onChange={(e) => updateNotificationPreferences({ streakReminderTime: e.target.value })}
              className="w-full px-3 py-1.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
