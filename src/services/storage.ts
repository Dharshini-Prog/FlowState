import {
  AcademicSettings,
  AcademicSubject,
  CodingLog,
  Course,
  Exam,
  FlowStateData,
  FocusSession,
  GamificationState,
  JapaneseLog,
  MonthlyGoal,
  NotificationPreferences,
  SemesterRecord,
  SkillCourse,
  Task,
  UserSettings,
} from '../types';
import { createDefaultConvertedAssessments, DEFAULT_GRADE_BOUNDARIES } from '../utils/academicCalculations';

const STORAGE_KEY = 'flowstate_app_data_v1';

export const DEFAULT_ACADEMIC_SETTINGS: AcademicSettings = {
  gradeBoundaries: DEFAULT_GRADE_BOUNDARIES,
  allowCustomScale: false,
  defaultCieScheme: {
    cie1Max: 50,
    cie1Weight: 20,
    cie2Max: 50,
    cie2Weight: 20,
    cie3Max: 100,
    cie3Weight: 40,
    assignment1Max: 10,
    assignment1Weight: 5,
    assignment2Max: 10,
    assignment2Weight: 5,
    assignment3Max: 20,
    assignment3Weight: 10,
  },
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  displayName: 'Scholar',
  theme: 'dark-default',
  defaultFocusDuration: 25,
  defaultShortBreak: 5,
  defaultLongBreak: 15,
  dailyTaskGoal: 5,
  dailyCodingGoal: 3,
  dailyJapaneseGoal: 20,
  targetCGPA: 8.5,
  academicSettings: DEFAULT_ACADEMIC_SETTINGS,
};

/**
 * Creates a completely clean, zero-data FlowState state for newly registered users.
 * All arrays start empty, all 8 semesters start uncompleted with 0 GPA,
 * and XP/diamonds start at 0 with all badges and chests locked.
 */
export function createCleanUserData(displayName: string = 'Scholar'): FlowStateData {
  const semesterRecords: SemesterRecord[] = Array.from({ length: 8 }, (_, idx) => ({
    semesterNumber: idx + 1,
    isCompleted: false,
  }));

  const gamification: GamificationState = {
    xp: 0,
    diamonds: 0,
    avatarEmoji: '🚀',
    unlockedBadges: [],
    openedChests: [],
    transactions: [],
  };

  const notifications: NotificationPreferences = {
    enabled: false,
    dailyTaskReminderTime: '09:00',
    courseReminderTime: '19:00',
    streakReminderTime: '21:00',
    examAlerts: true,
    dailyRewardsReminder: true,
  };

  return {
    tasks: [],
    focusSessions: [],
    monthlyGoals: [],
    courses: [],
    skillCourses: [],
    codingLogs: [],
    japaneseLogs: [],
    subjects: [],
    semesterRecords,
    exams: [],
    settings: {
      ...DEFAULT_USER_SETTINGS,
      displayName,
    },
    gamification,
    notifications,
    examFocusMode: false,
  };
}

/**
 * Detects whether a stored payload contains legacy preloaded sample records (e.g. Alex Chen seed).
 */
export function isDemoSeedData(data: FlowStateData | null | undefined): boolean {
  if (!data) return false;
  const hasSeedTx = data.gamification?.transactions?.some(
    (t) => t.sourceId === 'seed-diamonds' || t.sourceId === 'seed-xp'
  );
  const hasDemoCourses = data.courses?.some(
    (c) => c.id === 'course-1' && c.code === 'CS6401' && c.instructor === 'Dr. R. Ramanujan'
  );
  const hasDemoSubjects = data.subjects?.some(
    (s) => s.id === 'sub-1' && s.code === 'CS6401'
  );
  const hasAlexChen = data.settings?.displayName === 'Alex Chen';
  return Boolean(hasSeedTx || hasDemoCourses || hasDemoSubjects || (hasAlexChen && (data.courses?.length ?? 0) <= 4));
}

export interface IStorageService {
  loadData(): FlowStateData;
  saveData(data: FlowStateData): void;
  exportJSON(): string;
  importJSON(jsonString: string): { success: boolean; error?: string };
  resetToDefaults(): FlowStateData;
  loadUserData(userId?: string): FlowStateData;
  saveUserData(data: FlowStateData, userId?: string): void;
}

export class LocalStorageService implements IStorageService {
  private getKey(userId?: string): string {
    return userId ? `${STORAGE_KEY}_user_${userId}` : STORAGE_KEY;
  }

  loadData(): FlowStateData {
    return this.loadUserData();
  }

  loadUserData(userId?: string): FlowStateData {
    const key = this.getKey(userId);
    try {
      const serialized = localStorage.getItem(key);
      if (!serialized) {
        const initial = createCleanUserData();
        this.saveUserData(initial, userId);
        return initial;
      }
      const parsed = JSON.parse(serialized) as FlowStateData;

      // Purge legacy demo seed data if previously stored for this user
      if (isDemoSeedData(parsed)) {
        const clean = createCleanUserData(
          parsed.settings?.displayName && parsed.settings.displayName !== 'Alex Chen'
            ? parsed.settings.displayName
            : 'Scholar'
        );
        this.saveUserData(clean, userId);
        return clean;
      }

      // Handle schema migration or missing fields gracefully
      const settings = parsed.settings ? { ...DEFAULT_USER_SETTINGS, ...parsed.settings } : DEFAULT_USER_SETTINGS;
      if (settings.displayName === 'Alex Chen') {
        settings.displayName = 'Scholar';
      }
      if (settings.academicSettings?.gradeBoundaries) {
        const sBoundary = settings.academicSettings.gradeBoundaries.find((b) => b.grade === 'S');
        if (sBoundary && sBoundary.min === 90) {
          settings.academicSettings.gradeBoundaries = DEFAULT_GRADE_BOUNDARIES;
        }
      }

      const rawSubjects = Array.isArray(parsed.subjects) ? parsed.subjects : [];
      const subjects = rawSubjects.map((s: AcademicSubject) => {
        const updated = { ...s };
        if (!updated.convertedAssessments || updated.convertedAssessments.length === 0) {
          updated.convertedAssessments = createDefaultConvertedAssessments(updated.type);
        }
        if (updated.internalMaxMarks === undefined) {
          updated.internalMaxMarks = updated.type === 'laboratory' || updated.type === 'project' ? 100 : 40;
        }
        return updated;
      });

      const rawRecords = Array.isArray(parsed.semesterRecords) ? parsed.semesterRecords : [];
      const semesterRecords: SemesterRecord[] = Array.from({ length: 8 }, (_, idx) => {
        const semNum = idx + 1;
        const existing = rawRecords.find((r) => r.semesterNumber === semNum);
        return existing ? existing : { semesterNumber: semNum, isCompleted: false };
      });

      return {
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : [],
        monthlyGoals: Array.isArray(parsed.monthlyGoals) ? parsed.monthlyGoals : [],
        courses: Array.isArray(parsed.courses) ? parsed.courses : [],
        codingLogs: Array.isArray(parsed.codingLogs) ? parsed.codingLogs : [],
        japaneseLogs: Array.isArray(parsed.japaneseLogs) ? parsed.japaneseLogs : [],
        subjects,
        semesterRecords,
        skillCourses: Array.isArray(parsed.skillCourses) ? parsed.skillCourses : [],
        exams: Array.isArray(parsed.exams) ? parsed.exams : [],
        settings,
        gamification: parsed.gamification || {
          xp: 0,
          diamonds: 0,
          avatarEmoji: '🚀',
          unlockedBadges: [],
          openedChests: [],
          transactions: [],
        },
        notifications: parsed.notifications || {
          enabled: false,
          dailyTaskReminderTime: '09:00',
          courseReminderTime: '19:00',
          streakReminderTime: '21:00',
          examAlerts: true,
          dailyRewardsReminder: true,
        },
        examFocusMode: Boolean(parsed.examFocusMode),
      };
    } catch (err) {
      console.error('Failed to load FlowState data, initializing fallback:', err);
      return createCleanUserData();
    }
  }

  saveData(data: FlowStateData): void {
    this.saveUserData(data);
  }

  saveUserData(data: FlowStateData, userId?: string): void {
    const key = this.getKey(userId);
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      console.error('Failed to save FlowState data to LocalStorage:', err);
    }
  }

  exportJSON(): string {
    const data = this.loadData();
    return JSON.stringify(data, null, 2);
  }

  importJSON(jsonString: string): { success: boolean; error?: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, error: 'Invalid JSON format: root is not an object.' };
      }
      if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.subjects)) {
        return { success: false, error: 'JSON missing required task or academic subjects arrays.' };
      }
      this.saveData(parsed as FlowStateData);
      return { success: true };
    } catch (err) {
      return { success: false, error: (err as Error).message || 'Failed to parse JSON file.' };
    }
  }

  resetToDefaults(): FlowStateData {
    const initial = createCleanUserData();
    this.saveData(initial);
    return initial;
  }
}

// Singleton storage instance
export const storageService: IStorageService = new LocalStorageService();
