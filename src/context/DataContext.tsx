import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  AcademicSettings,
  AcademicSubject,
  CodingLog,
  Course,
  Exam,
  FlowStateData,
  FocusSession,
  JapaneseLog,
  MonthlyGoal,
  NotificationPreferences,
  SemesterRecord,
  SkillCourse,
  SkillCourseActivity,
  Task,
  UserSettings,
} from '../types';
import { storageService, isDemoSeedData, createCleanUserData } from '../services/storage';
import {
  calculateCourseStreak,
  getChestStates,
  getLevelFromXp,
  getLocalDateString,
  getOffsetLocalDateString,
  TREASURE_CHESTS,
} from '../utils/gamification';
import { useAuth } from './AuthContext';
import { loadUserDataFromSupabase, saveUserDataToSupabase, isSupabaseConfigured } from '../services/supabase';

interface DataContextType {
  data: FlowStateData;
  // Tasks
  addTask: (task: Omit<Task, 'id'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;

  // Focus sessions
  addFocusSession: (session: Omit<FocusSession, 'id'>) => FocusSession;

  // Monthly goals
  addMonthlyGoal: (month: string, text: string) => MonthlyGoal;
  updateMonthlyGoal: (id: string, text: string) => void;
  toggleMonthlyGoal: (id: string) => void;
  deleteMonthlyGoal: (id: string) => void;

  // Courses
  addCourse: (course: Omit<Course, 'id'>) => Course;
  updateCourse: (id: string, updates: Partial<Course>) => void;
  deleteCourse: (id: string) => void;

  // Coding logs
  addCodingLog: (log: Omit<CodingLog, 'id'>) => CodingLog;
  deleteCodingLog: (id: string) => void;

  // Japanese logs
  addJapaneseLog: (log: Omit<JapaneseLog, 'id'>) => JapaneseLog;
  deleteJapaneseLog: (id: string) => void;

  // Academic subjects & semester records
  addSubject: (subject: Omit<AcademicSubject, 'id'>) => AcademicSubject;
  updateSubject: (id: string, updates: Partial<AcademicSubject>) => void;
  deleteSubject: (id: string) => void;
  updateSemesterRecord: (semesterNumber: number, updates: Partial<SemesterRecord>) => void;

  // Exams
  addExam: (exam: Omit<Exam, 'id'>) => Exam;
  updateExam: (id: string, updates: Partial<Exam>) => void;
  deleteExam: (id: string) => void;

  // Settings & Modes
  updateSettings: (updates: Partial<UserSettings>) => void;
  updateAcademicSettings: (updates: Partial<AcademicSettings>) => void;
  updateNotificationPreferences: (updates: Partial<NotificationPreferences>) => void;
  toggleExamFocusMode: () => void;

  // Skill Courses
  addSkillCourse: (course: Omit<SkillCourse, 'id' | 'activities' | 'currentStreak' | 'longestStreak' | 'totalActiveDays'>) => SkillCourse;
  updateSkillCourse: (id: string, updates: Partial<SkillCourse>) => void;
  deleteSkillCourse: (id: string) => void;
  logSkillCourseActivity: (courseId: string, activity: Omit<SkillCourseActivity, 'id'>) => void;

  // Gamification & Rewards
  awardReward: (xp: number, diamonds: number, reason: string, sourceId?: string) => void;
  openTreasureChest: (chestId: string) => { success: boolean; rewardSummary?: string };
  claimDailyReward: () => { success: boolean };
  setAvatarEmoji: (emoji: string) => void;

  // Data persistence
  exportDataJSON: () => string;
  importDataJSON: (jsonStr: string) => { success: boolean; error?: string };
  resetAllData: () => void;

  // Derived real metrics
  metrics: {
    todayDateStr: string;
    productivityScore: number;
    todayFocusMinutes: number;
    todayTasksTotal: number;
    todayTasksCompleted: number;
    focusStreak: number;
    codingStreak: number;
    japaneseStreak: number;
    upcomingExamsCount: number;
  };
}

const DataContext = createContext<DataContextType | null>(null);

function calculateDailyStreak(datesList: string[]): number {
  if (!datesList.length) return 0;
  const uniqueDates = Array.from(new Set(datesList)).sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // If most recent is neither today nor yesterday, streak is broken
  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
    return 0;
  }

  let streak = 0;
  let checkDate = new Date(uniqueDates[0]);

  for (let i = 0; i < uniqueDates.length; i++) {
    const curDateStr = checkDate.toISOString().split('T')[0];
    if (uniqueDates.includes(curDateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id;

  const [data, setData] = useState<FlowStateData>(() => storageService.loadUserData(userId));

  // Reload data when active user changes (or signs out)
  useEffect(() => {
    let active = true;

    async function syncUser() {
      // 1. Load local cache for this user immediately for instant responsiveness
      const local = storageService.loadUserData(userId);
      if (active) setData(local);

      // 2. If logged in and Supabase is configured, fetch remote data
      if (userId && isSupabaseConfigured()) {
        try {
          const remote = await loadUserDataFromSupabase(userId);
          if (active && remote) {
            if (isDemoSeedData(remote)) {
              const cleaned = createCleanUserData(user?.user_metadata?.full_name || 'Scholar');
              setData(cleaned);
              storageService.saveUserData(cleaned, userId);
              await saveUserDataToSupabase(userId, cleaned);
            } else {
              setData(remote);
              storageService.saveUserData(remote, userId);
            }
          } else if (active && !remote && local) {
            // First time login - seed initial user records to Supabase
            await saveUserDataToSupabase(userId, local);
          }
        } catch (e) {
          console.warn('Supabase remote sync fallback to local cache:', e);
        }
      }
    }

    syncUser();

    return () => {
      active = false;
    };
  }, [userId]);

  // Persist locally and sync to Supabase on data changes
  useEffect(() => {
    storageService.saveUserData(data, userId);

    if (userId && isSupabaseConfigured()) {
      const timer = setTimeout(() => {
        saveUserDataToSupabase(userId, data).catch((err) => {
          console.warn('Debounced Supabase sync error:', err);
        });
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [data, userId]);

  // Tasks CRUD
  const addTask = (taskInput: Omit<Task, 'id'>): Task => {
    const newTask: Task = {
      ...taskInput,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  };

  const deleteTask = (id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const toggleTask = (id: string) => {
    setData((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      const nextCompleted = target ? !target.completed : false;
      const updatedTasks = prev.tasks.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }
        return t;
      });

      let gamification = prev.gamification;
      if (nextCompleted && gamification) {
        const sourceId = `task-complete-${id}`;
        const alreadyRewarded = gamification.transactions.some((tx) => tx.sourceId === sourceId);
        if (!alreadyRewarded) {
          const xpGain = target?.priority === 'High' ? 25 : target?.priority === 'Medium' ? 15 : 10;
          const diamondGain = target?.priority === 'High' ? 5 : 2;
          gamification = {
            ...gamification,
            xp: gamification.xp + xpGain,
            diamonds: gamification.diamonds + diamondGain,
            transactions: [
              {
                id: `tx-${Date.now()}-xp`,
                sourceId,
                type: 'xp' as const,
                amount: xpGain,
                reason: `Completed task: ${target?.title.slice(0, 30) || 'Task'}`,
                timestamp: new Date().toISOString(),
              },
              {
                id: `tx-${Date.now()}-dm`,
                sourceId,
                type: 'diamond' as const,
                amount: diamondGain,
                reason: `Task completion bonus`,
                timestamp: new Date().toISOString(),
              },
              ...gamification.transactions,
            ].slice(0, 50),
          };
        }
      }

      return {
        ...prev,
        tasks: updatedTasks,
        gamification,
      };
    });
  };

  // Focus Session
  const addFocusSession = (sessionInput: Omit<FocusSession, 'id'>): FocusSession => {
    const newSession: FocusSession = {
      ...sessionInput,
      id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setData((prev) => ({
      ...prev,
      focusSessions: [newSession, ...prev.focusSessions],
    }));
    return newSession;
  };

  // Monthly Goals
  const addMonthlyGoal = (month: string, text: string): MonthlyGoal => {
    const newGoal: MonthlyGoal = {
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      month,
      text,
      completed: false,
    };
    setData((prev) => ({
      ...prev,
      monthlyGoals: [...prev.monthlyGoals, newGoal],
    }));
    return newGoal;
  };

  const updateMonthlyGoal = (id: string, text: string) => {
    setData((prev) => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map((g) => (g.id === id ? { ...g, text } : g)),
    }));
  };

  const toggleMonthlyGoal = (id: string) => {
    setData((prev) => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map((g) => (g.id === id ? { ...g, completed: !g.completed } : g)),
    }));
  };

  const deleteMonthlyGoal = (id: string) => {
    setData((prev) => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.filter((g) => g.id !== id),
    }));
  };

  // Courses
  const addCourse = (courseInput: Omit<Course, 'id'>): Course => {
    const newCourse: Course = {
      ...courseInput,
      id: `course-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setData((prev) => ({
      ...prev,
      courses: [...prev.courses, newCourse],
    }));
    return newCourse;
  };

  const updateCourse = (id: string, updates: Partial<Course>) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  };

  const deleteCourse = (id: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  };

  // Coding Logs
  const addCodingLog = (logInput: Omit<CodingLog, 'id'>): CodingLog => {
    const newLog: CodingLog = {
      ...logInput,
      id: `code-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setData((prev) => ({
      ...prev,
      codingLogs: [newLog, ...prev.codingLogs],
    }));
    return newLog;
  };

  const deleteCodingLog = (id: string) => {
    setData((prev) => ({
      ...prev,
      codingLogs: prev.codingLogs.filter((l) => l.id !== id),
    }));
  };

  // Japanese Logs
  const addJapaneseLog = (logInput: Omit<JapaneseLog, 'id'>): JapaneseLog => {
    const newLog: JapaneseLog = {
      ...logInput,
      id: `jp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setData((prev) => ({
      ...prev,
      japaneseLogs: [newLog, ...prev.japaneseLogs],
    }));
    return newLog;
  };

  const deleteJapaneseLog = (id: string) => {
    setData((prev) => ({
      ...prev,
      japaneseLogs: prev.japaneseLogs.filter((l) => l.id !== id),
    }));
  };

  // Academic Subjects
  const addSubject = (subjectInput: Omit<AcademicSubject, 'id'>): AcademicSubject => {
    const newSubject: AcademicSubject = {
      ...subjectInput,
      id: `subj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubject],
    }));
    return newSubject;
  };

  const updateSubject = (id: string, updates: Partial<AcademicSubject>) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const deleteSubject = (id: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
  };

  const updateSemesterRecord = (semesterNumber: number, updates: Partial<SemesterRecord>) => {
    if (semesterNumber < 1 || semesterNumber > 8) return;
    setData((prev) => {
      const existing = prev.semesterRecords || [];
      const found = existing.some((r) => r.semesterNumber === semesterNumber);
      const nextRecords = found
        ? existing.map((r) => (r.semesterNumber === semesterNumber ? { ...r, ...updates } : r))
        : [...existing, { semesterNumber, isCompleted: false, ...updates }];
      return {
        ...prev,
        semesterRecords: nextRecords,
      };
    });
  };

  // Exams
  const addExam = (examInput: Omit<Exam, 'id'>): Exam => {
    const newExam: Exam = {
      ...examInput,
      id: `exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setData((prev) => ({
      ...prev,
      exams: [...prev.exams, newExam],
    }));
    return newExam;
  };

  const updateExam = (id: string, updates: Partial<Exam>) => {
    setData((prev) => ({
      ...prev,
      exams: prev.exams.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
  };

  const deleteExam = (id: string) => {
    setData((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== id),
    }));
  };

  // Settings
  const updateSettings = (updates: Partial<UserSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const updateAcademicSettings = (updates: Partial<AcademicSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        academicSettings: {
          ...prev.settings.academicSettings,
          ...updates,
        },
      },
    }));
  };

  const toggleExamFocusMode = () => {
    setData((prev) => ({
      ...prev,
      examFocusMode: !prev.examFocusMode,
    }));
  };

  // Persistence
  const exportDataJSON = () => {
    return JSON.stringify(data, null, 2);
  };

  const importDataJSON = (jsonStr: string) => {
    const res = storageService.importJSON(jsonStr);
    if (res.success) {
      setData(storageService.loadData());
    }
    return res;
  };

  const resetAllData = () => {
    const fresh = storageService.resetToDefaults();
    setData(fresh);
  };

  // Derived real metrics
  const metrics = useMemo(() => {
    const todayDateStr = new Date().toISOString().split('T')[0];

    // Today's focus sessions
    const todaySessions = data.focusSessions.filter((s) => {
      const sDate = s.completedAt.split('T')[0];
      return sDate === todayDateStr && s.mode === 'focus';
    });
    const todayFocusMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

    // Today's tasks
    const todayTasks = data.tasks.filter((t) => t.dueDate === todayDateStr);
    const todayTasksTotal = todayTasks.length;
    const todayTasksCompleted = todayTasks.filter((t) => t.completed).length;

    // Coding problems today
    const codingToday = data.codingLogs
      .filter((l) => l.date === todayDateStr)
      .reduce((acc, l) => acc + l.problemsSolved, 0);

    // Productivity score formula:
    // (Tasks completed / Goal * 40%) + (Focus minutes / (Goal*25) * 40%) + (Coding / Goal * 20%) capped at 100
    const taskScore = data.settings.dailyTaskGoal > 0
      ? Math.min(1, todayTasksCompleted / data.settings.dailyTaskGoal) * 40
      : 20;
    const expectedFocusMins = data.settings.defaultFocusDuration * 2; // e.g. 50 mins
    const focusScore = Math.min(1, todayFocusMinutes / expectedFocusMins) * 40;
    const codingScore = data.settings.dailyCodingGoal > 0
      ? Math.min(1, codingToday / data.settings.dailyCodingGoal) * 20
      : 20;

    const productivityScore = Math.round(taskScore + focusScore + codingScore);

    // Streaks
    const focusDates = data.focusSessions.map((s) => s.completedAt.split('T')[0]);
    const focusStreak = calculateDailyStreak(focusDates);

    const codingDates = data.codingLogs.map((c) => c.date);
    const codingStreak = calculateDailyStreak(codingDates);

    const jpDates = data.japaneseLogs.map((j) => j.date);
    const japaneseStreak = calculateDailyStreak(jpDates);

    // Upcoming exams
    const upcomingExams = data.exams.filter((e) => e.date >= todayDateStr);

    return {
      todayDateStr,
      productivityScore: Math.min(100, Math.max(0, productivityScore)),
      todayFocusMinutes,
      todayTasksTotal,
      todayTasksCompleted,
      focusStreak,
      codingStreak,
      japaneseStreak,
      upcomingExamsCount: upcomingExams.length,
    };
  }, [data]);

  const updateNotificationPreferences = (updates: Partial<NotificationPreferences>) => {
    setData((prev) => ({
      ...prev,
      notifications: {
        ...(prev.notifications || {
          enabled: false,
          dailyTaskReminderTime: '09:00',
          courseReminderTime: '19:00',
          streakReminderTime: '21:00',
          examAlerts: true,
          dailyRewardsReminder: true,
        }),
        ...updates,
      },
    }));
  };

  const addSkillCourse = (
    courseInput: Omit<SkillCourse, 'id' | 'activities' | 'currentStreak' | 'longestStreak' | 'totalActiveDays'>
  ): SkillCourse => {
    const newCourse: SkillCourse = {
      ...courseInput,
      id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      activities: [],
      currentStreak: 0,
      longestStreak: 0,
      totalActiveDays: 0,
    };
    setData((prev) => ({
      ...prev,
      skillCourses: [newCourse, ...(prev.skillCourses || [])],
    }));
    return newCourse;
  };

  const updateSkillCourse = (id: string, updates: Partial<SkillCourse>) => {
    setData((prev) => ({
      ...prev,
      skillCourses: (prev.skillCourses || []).map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  };

  const deleteSkillCourse = (id: string) => {
    setData((prev) => ({
      ...prev,
      skillCourses: (prev.skillCourses || []).filter((c) => c.id !== id),
    }));
  };

  const logSkillCourseActivity = (courseId: string, activityInput: Omit<SkillCourseActivity, 'id'>) => {
    setData((prev) => {
      const courses = prev.skillCourses || [];
      let xpEarned = 0;
      let diamondsEarned = 0;
      let courseName = '';

      const updatedCourses = courses.map((c) => {
        if (c.id !== courseId) return c;
        courseName = c.name;
        const newActivity: SkillCourseActivity = {
          ...activityInput,
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        const nextActivities = [newActivity, ...c.activities];
        const streakInfo = calculateCourseStreak(nextActivities, c.dailyTargetMinutes);
        const nextCompletedLessons =
          c.completedLessons !== undefined && activityInput.lessonsCompleted
            ? c.completedLessons + activityInput.lessonsCompleted
            : c.completedLessons;
        xpEarned = 20;
        diamondsEarned = 5;
        return {
          ...c,
          activities: nextActivities,
          completedLessons: nextCompletedLessons,
          currentStreak: streakInfo.currentStreak,
          longestStreak: Math.max(c.longestStreak, streakInfo.longestStreak),
          totalActiveDays: streakInfo.totalActiveDays,
          lastActivityDate: streakInfo.lastActivityDate,
        };
      });

      let gamification = prev.gamification;
      if (gamification && xpEarned > 0) {
        const sourceId = `skill-act-${courseId}-${activityInput.date}`;
        const alreadyRewarded = gamification.transactions.some((tx) => tx.sourceId === sourceId);
        if (!alreadyRewarded) {
          gamification = {
            ...gamification,
            xp: gamification.xp + xpEarned,
            diamonds: gamification.diamonds + diamondsEarned,
            transactions: [
              {
                id: `tx-${Date.now()}-sxp`,
                sourceId,
                type: 'xp' as const,
                amount: xpEarned,
                reason: `Practiced ${courseName}`,
                timestamp: new Date().toISOString(),
              },
              {
                id: `tx-${Date.now()}-sdm`,
                sourceId,
                type: 'diamond' as const,
                amount: diamondsEarned,
                reason: `Daily learning bonus`,
                timestamp: new Date().toISOString(),
              },
              ...gamification.transactions,
            ].slice(0, 50),
          };
        }
      }

      return {
        ...prev,
        skillCourses: updatedCourses,
        gamification,
      };
    });
  };

  const awardReward = (xp: number, diamonds: number, reason: string, sourceId?: string) => {
    setData((prev) => {
      const g = prev.gamification || {
        xp: 0,
        diamonds: 0,
        avatarEmoji: '🚀',
        unlockedBadges: [],
        openedChests: [],
        transactions: [],
      };
      if (sourceId && g.transactions.some((tx) => tx.sourceId === sourceId)) {
        return prev;
      }
      const nextTransactions = [...g.transactions];
      if (xp > 0) {
        nextTransactions.unshift({
          id: `tx-${Date.now()}-xp`,
          sourceId,
          type: 'xp' as const,
          amount: xp,
          reason,
          timestamp: new Date().toISOString(),
        });
      }
      if (diamonds > 0) {
        nextTransactions.unshift({
          id: `tx-${Date.now()}-dm`,
          sourceId,
          type: 'diamond' as const,
          amount: diamonds,
          reason,
          timestamp: new Date().toISOString(),
        });
      }
      return {
        ...prev,
        gamification: {
          ...g,
          xp: g.xp + xp,
          diamonds: g.diamonds + diamonds,
          transactions: nextTransactions.slice(0, 50),
        },
      };
    });
  };

  const openTreasureChest = (chestId: string): { success: boolean; rewardSummary?: string } => {
    const chest = TREASURE_CHESTS.find((c) => c.id === chestId);
    if (!chest) return { success: false };

    const g = data.gamification;
    if (!g || g.openedChests.some((oc) => oc.chestId === chestId)) {
      return { success: false };
    }

    const today = getLocalDateString();
    const weekStart = getOffsetLocalDateString(-6);
    const completedTasksToday = data.tasks.filter((t) => t.completed && t.dueDate === today).length;
    const completedTasksThisWeek = data.tasks.filter(
      (t) => t.completed && t.dueDate >= weekStart && t.dueDate <= today
    ).length;
    const maxStreak = Math.max(
      metrics.focusStreak,
      metrics.codingStreak,
      ...(data.skillCourses || []).map((c) => c.currentStreak),
      0
    );
    const level = getLevelFromXp(g.xp).level;
    const evaluation = getChestStates({
      completedTasksToday,
      maxStreak,
      completedTasksThisWeek,
      unlockedBadgesCount: g.unlockedBadges.length,
      level,
      openedChests: g.openedChests,
    }).find((e) => e.chest.id === chestId);

    if (!evaluation || evaluation.status !== 'AVAILABLE') {
      return { success: false };
    }

    const rewardSummary = `+${chest.xpReward} XP & +${chest.diamondReward} Diamonds`;
    setData((prev) => {
      const cur = prev.gamification || {
        xp: 0,
        diamonds: 0,
        avatarEmoji: '🚀',
        unlockedBadges: [],
        openedChests: [],
        transactions: [],
      };
      if (cur.openedChests.some((oc) => oc.chestId === chestId)) return prev;
      return {
        ...prev,
        gamification: {
          ...cur,
          xp: cur.xp + chest.xpReward,
          diamonds: cur.diamonds + chest.diamondReward,
          openedChests: [
            { chestId, openedAt: new Date().toISOString(), rewardSummary },
            ...cur.openedChests,
          ],
          transactions: [
            {
              id: `tx-${Date.now()}-cxp`,
              sourceId: `chest-${chestId}`,
              type: 'xp' as const,
              amount: chest.xpReward,
              reason: `Opened ${chest.name}`,
              timestamp: new Date().toISOString(),
            },
            {
              id: `tx-${Date.now()}-cdm`,
              sourceId: `chest-${chestId}`,
              type: 'diamond' as const,
              amount: chest.diamondReward,
              reason: `Opened ${chest.name}`,
              timestamp: new Date().toISOString(),
            },
            ...cur.transactions,
          ].slice(0, 50),
        },
      };
    });
    return { success: true, rewardSummary };
  };

  const claimDailyReward = (): { success: boolean } => {
    const today = getLocalDateString();
    if (data.gamification?.dailyChecklistClaimedDate === today) {
      return { success: false };
    }
    setData((prev) => {
      const cur = prev.gamification || {
        xp: 0,
        diamonds: 0,
        avatarEmoji: '🚀',
        unlockedBadges: [],
        openedChests: [],
        transactions: [],
      };
      if (cur.dailyChecklistClaimedDate === today) return prev;
      return {
        ...prev,
        gamification: {
          ...cur,
          xp: cur.xp + 50,
          diamonds: cur.diamonds + 15,
          dailyChecklistClaimedDate: today,
          transactions: [
            {
              id: `tx-${Date.now()}-dxp`,
              sourceId: `daily-reward-${today}`,
              type: 'xp' as const,
              amount: 50,
              reason: 'Daily Rewards Centre Claim',
              timestamp: new Date().toISOString(),
            },
            {
              id: `tx-${Date.now()}-ddm`,
              sourceId: `daily-reward-${today}`,
              type: 'diamond' as const,
              amount: 15,
              reason: 'Daily Rewards Centre Claim',
              timestamp: new Date().toISOString(),
            },
            ...cur.transactions,
          ].slice(0, 50),
        },
      };
    });
    return { success: true };
  };

  const setAvatarEmoji = (emoji: string) => {
    setData((prev) => ({
      ...prev,
      gamification: {
        ...(prev.gamification || {
          xp: 0,
          diamonds: 0,
          avatarEmoji: emoji,
          unlockedBadges: [],
          openedChests: [],
          transactions: [],
        }),
        avatarEmoji: emoji,
      },
    }));
  };

  return (
    <DataContext.Provider
      value={{
        data,
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
        addFocusSession,
        addMonthlyGoal,
        updateMonthlyGoal,
        toggleMonthlyGoal,
        deleteMonthlyGoal,
        addCourse,
        updateCourse,
        deleteCourse,
        addCodingLog,
        deleteCodingLog,
        addJapaneseLog,
        deleteJapaneseLog,
        addSubject,
        updateSubject,
        deleteSubject,
        updateSemesterRecord,
        addExam,
        updateExam,
        deleteExam,
        updateSettings,
        updateAcademicSettings,
        updateNotificationPreferences,
        toggleExamFocusMode,
        addSkillCourse,
        updateSkillCourse,
        deleteSkillCourse,
        logSkillCourseActivity,
        awardReward,
        openTreasureChest,
        claimDailyReward,
        setAvatarEmoji,
        exportDataJSON,
        importDataJSON,
        resetAllData,
        metrics,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
