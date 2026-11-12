import React, { useState } from 'react';
import {
  User,
  GraduationCap,
  BookOpen,
  Sliders,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Plus,
  Trash2,
  Clock,
  Target,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getLocalDateString, getOffsetLocalDateString } from '../utils/gamification';

const AVATAR_OPTIONS = ['🚀', '⚡', '🎓', '💻', '🧠', '🌟', '🎯', '🔥', '🏆', '🦁', '🦉', '🎨'];

interface LearningTrackDraft {
  id: string;
  name: string;
  category: string;
  platform: string;
  courseType: 'duration' | 'flexible';
  startDate: string;
  targetCompletionDate?: string;
  dailyTargetMinutes: number;
}

export const OnboardingWizard: React.FC = () => {
  const { profile, updateProfile, completeOnboarding } = useAuth();
  const { updateSettings, addSkillCourse } = useData();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Personal Profile
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [timeZone, setTimeZone] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  });
  const [avatarEmoji, setAvatarEmoji] = useState(profile?.avatarEmoji || '🚀');

  // Step 2: Academic Info
  const [role, setRole] = useState<'college_student' | 'school_student' | 'working_professional' | 'independent_learner'>(
    profile?.role || 'college_student'
  );
  const [collegeName, setCollegeName] = useState(profile?.collegeName || '');
  const [degree, setDegree] = useState(profile?.degree || 'B.Tech / B.E. Computer Science');
  const [currentSemester, setCurrentSemester] = useState(String(profile?.currentSemester || 1));
  const [totalSemesters, setTotalSemesters] = useState(String(profile?.totalSemesters || 8));
  const [targetCgpa, setTargetCgpa] = useState(String(profile?.targetCgpa || 8.5));

  // Step 3: Learning Goals tracks (clean default: empty)
  const [tracks, setTracks] = useState<LearningTrackDraft[]>([]);

  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackCategory, setNewTrackCategory] = useState('Programming');
  const [newTrackPlatform, setNewTrackPlatform] = useState('Self-study');
  const [newTrackType, setNewTrackType] = useState<'duration' | 'flexible'>('flexible');
  const [newTrackMins, setNewTrackMins] = useState('30');
  const [showAddTrack, setShowAddTrack] = useState(false);

  // Step 4: Productivity Preferences
  const [focusDuration, setFocusDuration] = useState('25');
  const [shortBreak, setShortBreak] = useState('5');
  const [longBreak, setLongBreak] = useState('15');
  const [dailyTaskGoal, setDailyTaskGoal] = useState('5');
  const [themePreference, setThemePreference] = useState<'dark' | 'light' | 'system'>('dark');

  // Saving & Error feedback states
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAddTrack = () => {
    if (!newTrackName.trim()) return;
    setTracks([
      ...tracks,
      {
        id: `track-${Date.now()}`,
        name: newTrackName.trim(),
        category: newTrackCategory,
        platform: newTrackPlatform,
        courseType: newTrackType,
        startDate: getLocalDateString(),
        targetCompletionDate: newTrackType === 'duration' ? getOffsetLocalDateString(90) : undefined,
        dailyTargetMinutes: parseInt(newTrackMins, 10) || 30,
      },
    ]);
    setNewTrackName('');
    setShowAddTrack(false);
  };

  const handleFinish = async () => {
    if (isSaving) return;
    setErrorMessage(null);
    setIsSaving(true);

    try {
      const cleanDisplay = displayName.trim() || fullName.trim().split(' ')[0] || 'Scholar';
      const cleanFull = fullName.trim() || cleanDisplay;

      // 1. Save profile to Supabase
      const profileResult = await updateProfile({
        fullName: cleanFull,
        displayName: cleanDisplay,
        timeZone: timeZone || 'UTC',
        avatarEmoji: avatarEmoji || '🚀',
        role,
        collegeName: collegeName.trim() || undefined,
        degree: degree.trim() || undefined,
        currentSemester: parseInt(currentSemester, 10) || 1,
        totalSemesters: parseInt(totalSemesters, 10) || 8,
        targetCgpa: parseFloat(targetCgpa) || 8.5,
        onboardingCompleted: true,
      });

      if (!profileResult.success) {
        setErrorMessage(profileResult.error || 'Failed to save profile to database. Please try again.');
        setIsSaving(false);
        return;
      }

      // 2. Save settings to DataContext
      updateSettings({
        displayName: cleanDisplay,
        defaultFocusDuration: parseInt(focusDuration, 10) || 25,
        defaultShortBreak: parseInt(shortBreak, 10) || 5,
        defaultLongBreak: parseInt(longBreak, 10) || 15,
        dailyTaskGoal: parseInt(dailyTaskGoal, 10) || 5,
        targetCGPA: parseFloat(targetCgpa) || 8.5,
        theme: themePreference,
      });

      // 3. Add tracks to SkillCourses
      tracks.forEach((t) => {
        addSkillCourse({
          name: t.name,
          category: t.category,
          platform: t.platform,
          courseType: t.courseType,
          startDate: t.startDate,
          targetCompletionDate: t.targetCompletionDate,
          dailyTargetMinutes: t.dailyTargetMinutes,
          weeklyGoalDays: 5,
          reminderEnabled: true,
          reminderTime: '19:00',
          color: '#10b981',
        });
      });

      // 4. Mark onboarding completed in AuthContext
      const completeResult = await completeOnboarding();
      if (!completeResult.success) {
        setErrorMessage(completeResult.error || 'Failed to finalize setup.');
        setIsSaving(false);
        return;
      }

      setIsSaving(false);
    } catch (err) {
      console.error('Error during onboarding completion:', err);
      setErrorMessage((err as Error).message || 'An unexpected error occurred while completing setup.');
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d121c] border border-slate-200 dark:border-neutral-800 shadow-2xl text-slate-900 dark:text-neutral-100 my-8">
        
        {/* Progress Bar & Steps Indicator */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-neutral-400">
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-4 h-4" />
              <span>Personalized Setup</span>
            </span>
            <span>Step {step} of 4</span>
          </div>

          <div className="h-2 w-full bg-slate-100 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-[10px] sm:text-xs font-medium">
            <div className={step >= 1 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-neutral-500'}>
              1. Profile
            </div>
            <div className={step >= 2 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-neutral-500'}>
              2. Academics
            </div>
            <div className={step >= 3 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-neutral-500'}>
              3. Goals
            </div>
            <div className={step >= 4 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-neutral-500'}>
              4. Productivity
            </div>
          </div>
        </div>

        {/* STEP 1: Personal Profile */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Welcome! Let&apos;s personalize your space</h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                Tell us who you are so FlowState can customize your dashboard and daily notifications.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Full Legal Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Preferred Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alex"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                />
                <span className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5 block">
                  This will be shown on your greeting banner: &quot;Good morning, {displayName || 'Alex'}!&quot;
                </span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Choose Profile Avatar</label>
                <div className="flex items-center gap-2 flex-wrap">
                  {AVATAR_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setAvatarEmoji(emoji)}
                      className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border transition-all ${
                        avatarEmoji === emoji
                          ? 'bg-emerald-500/20 border-emerald-500 scale-110 shadow-sm'
                          : 'bg-slate-50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 hover:scale-105'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Time Zone</label>
                <input
                  type="text"
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-2.5 px-5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-900 dark:text-white flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Continue to Academics</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Academic Information */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Academic Journey & Degree</h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                Customize your university semester setup, internal assessment rules, and target CGPA.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">I am primarily a:</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {[
                    { id: 'college_student', label: 'College Student' },
                    { id: 'school_student', label: 'School Student' },
                    { id: 'working_professional', label: 'Working Dev' },
                    { id: 'independent_learner', label: 'Self Learner' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id as any)}
                      className={`p-2.5 rounded-xl border text-center font-medium transition-all ${
                        role === r.id
                          ? 'bg-violet-500/15 border-violet-500 text-violet-700 dark:text-violet-300 font-bold'
                          : 'bg-slate-50 dark:bg-neutral-950 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    College / University (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Stanford / Anna University"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Degree & Department (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. B.Tech Computer Science"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">Target CGPA (out of 10)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="5"
                    max="10"
                    value={targetCgpa}
                    onChange={(e) => setTargetCgpa(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="py-2.5 px-5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-900 dark:text-white flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Continue to Goals</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Learning Goals */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Personal Learning Tracks</h2>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                  Add skills, coding certifications, or habit-based study routines you want to build.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTrack(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Track</span>
              </button>
            </div>

            {/* List of active tracks */}
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {tracks.length === 0 ? (
                <div className="p-4 rounded-2xl border border-dashed border-slate-200 dark:border-neutral-800 text-center text-xs text-slate-500 dark:text-neutral-400">
                  No tracks added yet. Click &ldquo;Add Track&rdquo; above to set a target or continue to keep your workspace clean.
                </div>
              ) : (
                tracks.map((track) => (
                <div
                  key={track.id}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{track.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                        {track.courseType === 'duration' ? 'Duration-based' : 'Habit-based'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
                      {track.dailyTargetMinutes} mins daily · Platform: {track.platform}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTracks(tracks.filter((t) => t.id !== track.id))}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
            </div>

            {/* Add Track Inline Form */}
            {showAddTrack && (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 space-y-2 text-xs animate-in fade-in">
                <div className="font-bold text-slate-900 dark:text-white">New Learning Track</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Track Name (e.g. AWS Solutions Architect)"
                    value={newTrackName}
                    onChange={(e) => setNewTrackName(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-lg text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Platform (e.g. Coursera / LeetCode)"
                    value={newTrackPlatform}
                    onChange={(e) => setNewTrackPlatform(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newTrackType}
                    onChange={(e) => setNewTrackType(e.target.value as any)}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="duration">Fixed Duration (Target Date)</option>
                    <option value="flexible">Ongoing Habit (Daily Streak)</option>
                  </select>
                  <input
                    type="number"
                    min="10"
                    placeholder="Daily Goal (mins)"
                    value={newTrackMins}
                    onChange={(e) => setNewTrackMins(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddTrack(false)}
                    className="px-3 py-1 rounded-lg text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddTrack}
                    className="px-3 py-1 rounded-lg font-bold bg-emerald-500 text-slate-900 dark:text-white"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="py-2.5 px-5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-900 dark:text-white flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Continue to Preferences</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Productivity Preferences */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Productivity & Flow Defaults</h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                Configure your deep work focus timer, break intervals, and daily completion targets.
              </p>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Default Focus (mins)
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="120"
                    value={focusDuration}
                    onChange={(e) => setFocusDuration(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Short Break (mins)
                  </label>
                  <input
                    type="number"
                    min="3"
                    max="30"
                    value={shortBreak}
                    onChange={(e) => setShortBreak(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Long Break (mins)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="60"
                    value={longBreak}
                    onChange={(e) => setLongBreak(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Daily Task Target
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={dailyTaskGoal}
                    onChange={(e) => setDailyTaskGoal(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Theme Preference
                  </label>
                  <select
                    value={themePreference}
                    onChange={(e) => setThemePreference(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="dark">Dark Mode (Futuristic & Focused)</option>
                    <option value="light">Light Mode (Bright & Colourful)</option>
                    <option value="system">System Default</option>
                  </select>
                </div>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex justify-between pt-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setStep(3)}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleFinish}
                className="py-2.5 px-6 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-900 dark:text-white shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Setting Up Your FlowState...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complete Setup & Enter FlowState</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
