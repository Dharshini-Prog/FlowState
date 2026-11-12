export type Priority = 'Low' | 'Medium' | 'High';

export type TaskCategory =
  | 'Study'
  | 'Coding'
  | 'Academics'
  | 'Japanese'
  | 'Personal'
  | 'General';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  category: TaskCategory;
  completed: boolean;
  completedAt?: string;
  estimatedDuration?: number; // minutes
  courseId?: string;
}

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface FocusSession {
  id: string;
  mode: TimerMode;
  durationMinutes: number;
  completedAt: string; // ISO
  taskId?: string;
  taskTitle?: string;
  subjectOrCourse?: string;
}

export interface MonthlyGoal {
  id: string;
  month: string; // YYYY-MM
  text: string;
  completed: boolean;
  targetDate?: string;
}

export interface CourseResource {
  id: string;
  title: string;
  url?: string;
  type: 'link' | 'note' | 'book';
}

export interface Course {
  id: string;
  code: string;
  name: string;
  instructor?: string;
  semester: number;
  credits: number;
  color: string;
  progress: number; // 0-100
  resources: CourseResource[];
  notes?: string;
  targetGrade?: string;
  category?: 'Theory' | 'Lab' | 'Project';
}

export interface CodingLog {
  id: string;
  date: string; // YYYY-MM-DD
  platform: 'Skillrack' | 'LeetCode' | 'HackerRank' | 'CodeChef' | 'Other';
  topic: string;
  language: string;
  problemsSolved: number;
  durationMinutes: number;
  notes?: string;
}

export interface JapaneseLog {
  id: string;
  date: string; // YYYY-MM-DD
  topic: string;
  durationMinutes: number;
  itemsLearned: number; // kanji/vocab count
}

export type AssessmentKey =
  | 'cie1'
  | 'cie2'
  | 'cie3'
  | 'assignment1'
  | 'assignment2'
  | 'assignment3'
  | 'endSemesterExam';

export interface AssessmentItemConfig {
  name: string;
  obtained: number;
  max: number; // raw maximum marks e.g. 50
  weight: number; // contribution to final 100 marks e.g. 20
}

export interface SubjectAssessmentConfig {
  cie1: AssessmentItemConfig;
  cie2: AssessmentItemConfig;
  cie3: AssessmentItemConfig;
  assignment1: AssessmentItemConfig;
  assignment2: AssessmentItemConfig;
  assignment3: AssessmentItemConfig;
  endSemesterExam?: AssessmentItemConfig;
}

export interface ConvertedAssessmentEntry {
  id: string;
  group: 'cie1' | 'cie2' | 'cie3' | 'other';
  name: string;
  obtained: number | null;
  max: number;
}

export interface SemesterRecord {
  semesterNumber: number; // 1 to 8
  isCompleted: boolean;
  officialGpa?: number;
  credits?: number;
  completedAt?: string;
}

export interface AcademicSubject {
  id: string;
  semesterNumber: number;
  code: string;
  name: string;
  credits: number;
  type: 'theory' | 'laboratory' | 'project' | 'elective';
  isCompleted: boolean;
  isFailed: boolean;
  isRepeated: boolean;
  assessments: SubjectAssessmentConfig;
  convertedAssessments?: ConvertedAssessmentEntry[];
  internalMaxMarks?: number; // Default 40 for theory/elective, 100 for lab/project
  finalMarks?: number; // Calculated or manually confirmed out of 100
  gradeOverride?: string;
  gradePointOverride?: number;
  isOfficiallyVerified: boolean;
  notes?: string;
  expectedSeeMarks?: number;
  actualSeeMarks?: number;
}

export interface GradeBoundary {
  grade: string;
  min: number;
  max: number;
  gradePoint: number;
  description: string;
}

export interface AcademicSettings {
  gradeBoundaries: GradeBoundary[];
  allowCustomScale: boolean;
  defaultCieScheme: {
    cie1Max: number;
    cie1Weight: number;
    cie2Max: number;
    cie2Weight: number;
    cie3Max: number;
    cie3Weight: number;
    assignment1Max: number;
    assignment1Weight: number;
    assignment2Max: number;
    assignment2Weight: number;
    assignment3Max: number;
    assignment3Weight: number;
  };
}

export interface Exam {
  id: string;
  subjectName: string;
  subjectCode: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "09:30 AM - 12:30 PM"
  locationOrMode: string;
  type: 'CIE 1' | 'CIE 2' | 'Model Exam' | 'End Semester' | 'Practical' | 'Quiz';
  syllabusNotes?: string;
  priority: Priority;
}

export interface SkillCourseActivity {
  id: string;
  date: string; // YYYY-MM-DD (local timezone)
  durationMinutes: number;
  notes?: string;
  lessonsCompleted?: number;
}

export type SkillCourseType = 'duration' | 'flexible';

export interface SkillCourse {
  id: string;
  name: string;
  category: string;
  platform: string;
  courseType: SkillCourseType;
  startDate: string; // YYYY-MM-DD
  durationDays?: number; // For duration-based courses
  targetCompletionDate?: string; // For duration-based courses
  dailyTargetMinutes: number;
  weeklyGoalDays: number;
  reminderEnabled: boolean;
  reminderTime?: string; // HH:mm
  description?: string;
  url?: string;
  color: string;
  totalLessons?: number;
  completedLessons?: number;
  activities: SkillCourseActivity[];
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  lastActivityDate?: string; // YYYY-MM-DD
  completed?: boolean;
}

export interface RewardTransaction {
  id: string;
  sourceId?: string; // Prevents duplicate rewards for same achievement
  type: 'xp' | 'diamond';
  amount: number;
  reason: string;
  timestamp: string;
}

export interface UnlockedBadge {
  badgeId: string;
  unlockedAt: string;
}

export interface OpenedChest {
  chestId: string;
  openedAt: string;
  rewardSummary: string;
}

export interface GamificationState {
  xp: number;
  diamonds: number;
  avatarEmoji: string;
  unlockedBadges: UnlockedBadge[];
  openedChests: OpenedChest[];
  transactions: RewardTransaction[];
  dailyChecklistClaimedDate?: string; // YYYY-MM-DD
}

export interface NotificationPreferences {
  enabled: boolean;
  dailyTaskReminderTime: string;
  courseReminderTime: string;
  streakReminderTime: string;
  examAlerts: boolean;
  dailyRewardsReminder: boolean;
}

export interface UserSettings {
  displayName: string;
  theme: 'light' | 'dark' | 'system' | 'dark-default' | 'oled' | 'charcoal';
  defaultFocusDuration: number;
  defaultShortBreak: number;
  defaultLongBreak: number;
  dailyTaskGoal: number;
  dailyCodingGoal: number;
  dailyJapaneseGoal: number;
  targetCGPA: number;
  academicSettings: AcademicSettings;
}

export interface FlowStateData {
  tasks: Task[];
  focusSessions: FocusSession[];
  monthlyGoals: MonthlyGoal[];
  courses: Course[];
  skillCourses?: SkillCourse[];
  codingLogs: CodingLog[];
  japaneseLogs: JapaneseLog[];
  subjects: AcademicSubject[];
  semesterRecords?: SemesterRecord[];
  exams: Exam[];
  settings: UserSettings;
  gamification?: GamificationState;
  notifications?: NotificationPreferences;
  examFocusMode: boolean;
}
