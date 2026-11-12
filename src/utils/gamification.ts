import { SkillCourseActivity } from '../types';

/**
 * Returns local YYYY-MM-DD string without UTC timezone shift
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetLocalDateString(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return getLocalDateString(d);
}

/**
 * XP & Level System
 * Increasing XP requirements per level: Level N requires 100 * N XP to advance.
 */
export function getLevelFromXp(totalXp: number): {
  level: number;
  currentLevelXp: number;
  xpForNextLevel: number;
  progressPercent: number;
  title: string;
} {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  let required = 100;

  while (remaining >= required) {
    remaining -= required;
    level++;
    required = level * 100;
  }

  const titles = [
    'Novice Explorer',
    'Focused Apprentice',
    'Consistent Builder',
    'Flow Seeker',
    'Knowledge Crafter',
    'Streak Guardian',
    'Master Scholar',
    'Grand Strategist',
    'FlowState Legend',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];

  return {
    level,
    currentLevelXp: remaining,
    xpForNextLevel: required,
    progressPercent: Math.min(100, Math.round((remaining / required) * 100)),
    title,
  };
}

export type BadgeRarity = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Legendary';
export type BadgeCategory = 'Consistency' | 'Academic' | 'Learning' | 'Productivity';

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  rarity: BadgeRarity;
  category: BadgeCategory;
  icon: string;
  xpReward: number;
  diamondReward: number;
}

export const BADGE_CATALOG: BadgeDefinition[] = [
  // Consistency
  {
    id: 'first-step',
    name: 'First Step',
    description: 'Complete your very first task in FlowState.',
    rarity: 'Bronze',
    category: 'Consistency',
    icon: '🌱',
    xpReward: 25,
    diamondReward: 5,
  },
  {
    id: 'streak-3',
    name: '3-Day Streak',
    description: 'Maintain a 3-day learning or focus streak.',
    rarity: 'Bronze',
    category: 'Consistency',
    icon: '🔥',
    xpReward: 50,
    diamondReward: 10,
  },
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Maintain a 7-day learning streak.',
    rarity: 'Silver',
    category: 'Consistency',
    icon: '⚡',
    xpReward: 120,
    diamondReward: 25,
  },
  {
    id: 'monthly-master',
    name: 'Monthly Master',
    description: 'Maintain a 30-day learning streak.',
    rarity: 'Legendary',
    category: 'Consistency',
    icon: '👑',
    xpReward: 500,
    diamondReward: 100,
  },
  // Academic
  {
    id: 's-grade-achiever',
    name: 'S Grade Achiever',
    description: 'Predict or achieve an S grade (91+) in a subject.',
    rarity: 'Gold',
    category: 'Academic',
    icon: '🎓',
    xpReward: 150,
    diamondReward: 30,
  },
  {
    id: 'semester-finisher',
    name: 'Semester Finisher',
    description: 'Complete and lock an official semester record.',
    rarity: 'Platinum',
    category: 'Academic',
    icon: '🏛️',
    xpReward: 250,
    diamondReward: 50,
  },
  // Learning
  {
    id: 'language-explorer',
    name: 'Language Explorer',
    description: 'Log a language learning session (e.g. Japanese).',
    rarity: 'Bronze',
    category: 'Learning',
    icon: '🗾',
    xpReward: 40,
    diamondReward: 10,
  },
  {
    id: 'coding-rookie',
    name: 'Coding Rookie',
    description: 'Log your first coding practice session.',
    rarity: 'Bronze',
    category: 'Learning',
    icon: '💻',
    xpReward: 40,
    diamondReward: 10,
  },
  {
    id: 'course-completer',
    name: 'Course Completer',
    description: 'Finish a duration-based skill course.',
    rarity: 'Gold',
    category: 'Learning',
    icon: '🏆',
    xpReward: 200,
    diamondReward: 45,
  },
  // Productivity
  {
    id: 'task-crusher',
    name: 'Task Crusher',
    description: 'Complete 10 or more tasks.',
    rarity: 'Silver',
    category: 'Productivity',
    icon: '✅',
    xpReward: 100,
    diamondReward: 20,
  },
  {
    id: 'focus-master',
    name: 'Focus Master',
    description: 'Complete 5 or more Pomodoro focus sessions.',
    rarity: 'Silver',
    category: 'Productivity',
    icon: '⏱️',
    xpReward: 100,
    diamondReward: 20,
  },
];

export interface TreasureChestDefinition {
  id: string;
  name: string;
  type: 'Daily Chest' | 'Streak Chest' | 'Weekly Chest' | 'Achievement Chest' | 'Legendary Chest';
  description: string;
  unlockHint: string;
  xpReward: number;
  diamondReward: number;
  gradient: string;
}

export const TREASURE_CHESTS: TreasureChestDefinition[] = [
  {
    id: 'daily-chest',
    name: 'Daily Spark Chest',
    type: 'Daily Chest',
    description: 'Reward for completing your daily tasks & focus target.',
    unlockHint: 'Complete at least 1 task today',
    xpReward: 40,
    diamondReward: 15,
    gradient: 'from-emerald-400 to-cyan-500',
  },
  {
    id: 'streak-chest',
    name: 'Streak Flame Chest',
    type: 'Streak Chest',
    description: 'Celebrates your consistency across learning days.',
    unlockHint: 'Reach a 3-day streak on any skill or focus',
    xpReward: 80,
    diamondReward: 25,
    gradient: 'from-amber-400 to-orange-500',
  },
  {
    id: 'weekly-chest',
    name: 'Weekly Triumph Chest',
    type: 'Weekly Chest',
    description: 'Earned by staying productive throughout the week.',
    unlockHint: 'Complete 5+ tasks in total',
    xpReward: 120,
    diamondReward: 35,
    gradient: 'from-sky-400 to-indigo-500',
  },
  {
    id: 'achievement-chest',
    name: 'Scholar Achievement Chest',
    type: 'Achievement Chest',
    description: 'Unlocked by collecting 3 or more achievement badges.',
    unlockHint: 'Unlock 3 badges in the Gallery',
    xpReward: 150,
    diamondReward: 50,
    gradient: 'from-violet-400 to-fuchsia-500',
  },
  {
    id: 'legendary-chest',
    name: 'Legendary Flow Chest',
    type: 'Legendary Chest',
    description: 'The ultimate reward for dedicated FlowState masters.',
    unlockHint: 'Reach Level 3 or higher',
    xpReward: 300,
    diamondReward: 100,
    gradient: 'from-rose-400 via-amber-400 to-yellow-400',
  },
];

/**
 * Computes accurate local-timezone streak for a skill course.
 * Multiple activities on the same day do NOT increment the streak twice.
 */
export function calculateCourseStreak(
  activities: SkillCourseActivity[],
  dailyTargetMinutes: number
): {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  lastActivityDate?: string;
} {
  if (!activities || activities.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalActiveDays: 0 };
  }

  // Group minutes by local date YYYY-MM-DD
  const minutesByDate: Record<string, number> = {};
  for (const act of activities) {
    minutesByDate[act.date] = (minutesByDate[act.date] || 0) + act.durationMinutes;
  }

  // Active days where daily target was met (or any activity if target is 0)
  const qualifiedDates = Object.keys(minutesByDate)
    .filter((d) => minutesByDate[d] >= Math.max(1, dailyTargetMinutes))
    .sort();

  const allActiveDates = Object.keys(minutesByDate).sort();
  const totalActiveDays = allActiveDates.length;
  const lastActivityDate = allActiveDates[allActiveDates.length - 1];

  if (qualifiedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalActiveDays, lastActivityDate };
  }

  // Calculate longest streak
  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < qualifiedDates.length; i++) {
    const prev = new Date(`${qualifiedDates[i - 1]}T00:00:00`);
    const curr = new Date(`${qualifiedDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays === 1) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  // Calculate current streak (must include today or yesterday)
  const today = getLocalDateString();
  const yesterday = getOffsetLocalDateString(-1);
  const latestQualified = qualifiedDates[qualifiedDates.length - 1];

  let currentStreak = 0;
  if (latestQualified === today || latestQualified === yesterday) {
    currentStreak = 1;
    for (let i = qualifiedDates.length - 2; i >= 0; i--) {
      const next = new Date(`${qualifiedDates[i + 1]}T00:00:00`);
      const prev = new Date(`${qualifiedDates[i]}T00:00:00`);
      const diffDays = Math.round((next.getTime() - prev.getTime()) / 86400000);
      if (diffDays === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalActiveDays,
    lastActivityDate,
  };
}

export type ChestStatus = 'LOCKED' | 'AVAILABLE' | 'OPENED';

export interface ChestEvaluation {
  chest: TreasureChestDefinition;
  status: ChestStatus;
  progressText: string;
  openedAt?: string;
}

export function getChestStates(params: {
  completedTasksToday: number;
  maxStreak: number;
  completedTasksThisWeek: number;
  unlockedBadgesCount: number;
  level: number;
  openedChests: Array<{ chestId: string; openedAt: string }>;
}): ChestEvaluation[] {
  return TREASURE_CHESTS.map((chest) => {
    const openedRecord = params.openedChests.find((oc) => oc.chestId === chest.id);
    if (openedRecord) {
      return {
        chest,
        status: 'OPENED',
        progressText: `Collected ${new Date(openedRecord.openedAt).toLocaleDateString()}`,
        openedAt: openedRecord.openedAt,
      };
    }

    let eligible = false;
    let progressText = '';

    switch (chest.id) {
      case 'daily-chest':
        eligible = params.completedTasksToday >= 1;
        progressText = `${Math.min(1, params.completedTasksToday)} / 1 task today`;
        break;
      case 'streak-chest':
        eligible = params.maxStreak >= 3;
        progressText = `${Math.min(3, params.maxStreak)} / 3 day streak`;
        break;
      case 'weekly-chest':
        eligible = params.completedTasksThisWeek >= 5;
        progressText = `${Math.min(5, params.completedTasksThisWeek)} / 5 tasks this week`;
        break;
      case 'achievement-chest':
        eligible = params.unlockedBadgesCount >= 3;
        progressText = `${Math.min(3, params.unlockedBadgesCount)} / 3 badges`;
        break;
      case 'legendary-chest':
        eligible = params.level >= 3;
        progressText = `Level ${params.level} / 3`;
        break;
    }

    return {
      chest,
      status: eligible ? 'AVAILABLE' : 'LOCKED',
      progressText,
    };
  });
}

