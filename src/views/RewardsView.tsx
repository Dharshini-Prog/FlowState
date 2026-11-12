import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Gem,
  Sparkles,
  Gift,
  CheckCircle2,
  Lock,
  Flame,
  History,
  Star,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import {
  BADGE_CATALOG,
  getChestStates,
  getLevelFromXp,
  getLocalDateString,
  getOffsetLocalDateString,
} from '../utils/gamification';

export const RewardsView: React.FC = () => {
  const { data, metrics, openTreasureChest, claimDailyReward, setAvatarEmoji } = useData();
  const [chestFeedback, setChestFeedback] = useState<string | null>(null);
  const [dailyClaimedBanner, setDailyClaimedBanner] = useState(false);

  const gamification = data.gamification || {
    xp: 0,
    diamonds: 0,
    avatarEmoji: '🚀',
    unlockedBadges: [],
    openedChests: [],
    transactions: [],
  };

  const levelInfo = useMemo(() => getLevelFromXp(gamification.xp), [gamification.xp]);
  const today = getLocalDateString();
  const isDailyClaimed = gamification.dailyChecklistClaimedDate === today;

  const completedTasksToday = data.tasks.filter(
    (t) => t.completed && t.dueDate === today
  ).length;
  const weekStart = getOffsetLocalDateString(-6);
  const completedTasksThisWeek = data.tasks.filter(
    (t) => t.completed && t.dueDate >= weekStart && t.dueDate <= today
  ).length;
  const skillCourses = data.skillCourses || [];
  const maxStreak = Math.max(
    metrics.focusStreak,
    metrics.codingStreak,
    ...skillCourses.map((c) => c.currentStreak),
    0
  );

  const chestEvaluations = useMemo(
    () =>
      getChestStates({
        completedTasksToday,
        maxStreak,
        completedTasksThisWeek,
        unlockedBadgesCount: gamification.unlockedBadges.length,
        level: levelInfo.level,
        openedChests: gamification.openedChests,
      }),
    [
      completedTasksToday,
      maxStreak,
      completedTasksThisWeek,
      gamification.unlockedBadges.length,
      levelInfo.level,
      gamification.openedChests,
    ]
  );

  const practicedSkillToday = skillCourses.some((c) => c.lastActivityDate === today);
  const hasActiveStreak = maxStreak > 0;

  const dailyChecklist = [
    { label: 'Complete 3 tasks today', done: completedTasksToday >= 3, progress: `${Math.min(3, completedTasksToday)}/3` },
    { label: 'Complete 1 skill learning session', done: practicedSkillToday, progress: practicedSkillToday ? '1/1' : '0/1' },
    { label: 'Reach 25m daily focus target', done: metrics.todayFocusMinutes >= 25, progress: `${Math.min(25, metrics.todayFocusMinutes)}/25m` },
    { label: 'Maintain any active streak', done: hasActiveStreak, progress: hasActiveStreak ? 'Active' : '0d' },
  ];

  const handleOpenChest = (chestId: string) => {
    const res = openTreasureChest(chestId);
    if (res.success && res.rewardSummary) {
      setChestFeedback(`Chest opened! You received ${res.rewardSummary}!`);
      setTimeout(() => setChestFeedback(null), 4000);
    }
  };

  const handleClaimDaily = () => {
    const res = claimDailyReward();
    if (res.success) {
      setDailyClaimedBanner(true);
      setTimeout(() => setDailyClaimedBanner(false), 4000);
    }
  };

  const avatarOptions = ['🚀', '🦊', '🦉', '⚡', '🎯', '🐉', '🌸', '💎'];

  return (
    <div className="space-y-6">
      {/* Top Level, XP & Diamond Wallet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-gradient-to-br from-violet-500/15 via-fuchsia-500/10 to-cyan-500/15 dark:from-violet-950/50 dark:via-neutral-900/90 dark:to-cyan-950/40 border border-violet-200 dark:border-violet-800/50 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/80 dark:bg-neutral-900 border border-violet-200 dark:border-violet-700/60 flex items-center justify-center text-3xl shadow-sm">
                {gamification.avatarEmoji}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-600 text-slate-900 dark:text-white">
                    Level {levelInfo.level}
                  </span>
                  <span className="text-sm font-semibold text-violet-700 dark:text-violet-300">
                    {levelInfo.title}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1 font-mono">
                  {gamification.xp.toLocaleString()} XP
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {avatarOptions.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setAvatarEmoji(emoji)}
                  className={`w-8 h-8 rounded-xl text-base flex items-center justify-center transition-transform hover:scale-110 ${
                    gamification.avatarEmoji === emoji
                      ? 'bg-violet-600 text-slate-900 dark:text-white shadow-sm'
                      : 'bg-white/70 dark:bg-white/95 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800'
                  }`}
                  title="Select avatar"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-neutral-300">
              <span>Progress to Level {levelInfo.level + 1}</span>
              <span className="font-mono">
                {levelInfo.currentLevelXp} / {levelInfo.xpForNextLevel} XP ({levelInfo.progressPercent}%)
              </span>
            </div>
            <div className="h-3 rounded-full bg-white/70 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Diamond Wallet */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 dark:from-sky-950/40 dark:to-emerald-950/30 border border-sky-200 dark:border-sky-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Diamond Wallet
              </span>
              <Gem className="w-5 h-5 text-sky-500 dark:text-cyan-400" />
            </div>
            <div className="text-4xl font-bold font-mono text-slate-900 dark:text-white mt-2">
              {gamification.diamonds}
            </div>
            <p className="text-xs text-slate-600 dark:text-neutral-400 mt-1">
              Earn diamonds by completing daily goals, streaks, and opening treasure chests.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-sky-200/60 dark:border-neutral-800 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-neutral-400">Badges Unlocked</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {gamification.unlockedBadges.length} / {BADGE_CATALOG.length}
            </span>
          </div>
        </div>
      </div>

      {/* Daily Rewards Centre */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Daily Rewards Centre</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              Complete daily habits to claim your +50 XP & +15 Diamonds bonus.
            </p>
          </div>

          <button
            onClick={handleClaimDaily}
            disabled={isDailyClaimed}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              isDailyClaimed
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 cursor-default'
                : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-900 dark:text-white shadow-sm'
            }`}
          >
            {isDailyClaimed ? 'Daily Reward Claimed ✓' : 'Claim Daily Bonus (+50 XP, +15 💎)'}
          </button>
        </div>

        {dailyClaimedBanner && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            🎉 Daily Reward claimed! +50 XP and +15 Diamonds added to your wallet!
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {dailyChecklist.map((item, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${
                item.done
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50'
                  : 'bg-slate-50 dark:bg-neutral-950/60 border-slate-200 dark:border-neutral-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    item.done ? 'text-emerald-500' : 'text-slate-300 dark:text-neutral-700'
                  }`}
                />
                <span className="text-xs font-medium text-slate-800 dark:text-neutral-200">{item.label}</span>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-neutral-400">
                {item.progress}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Treasure Chests */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-fuchsia-500" />
            <span>Collectible Treasure Chests</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            Unlock and open chests to earn bonus XP and Diamonds. Each chest can be opened once.
          </p>
        </div>

        {chestFeedback && (
          <div className="p-3.5 rounded-xl bg-fuchsia-50 dark:bg-fuchsia-950/30 border border-fuchsia-200 dark:border-fuchsia-800/60 text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300">
            ✨ {chestFeedback}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {chestEvaluations.map(({ chest, status, progressText }) => {
            const isAvailable = status === 'AVAILABLE';
            const isOpened = status === 'OPENED';
            const isLocked = status === 'LOCKED';

            return (
              <div
                key={chest.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                  isAvailable
                    ? 'bg-gradient-to-br from-fuchsia-500/15 to-amber-500/15 dark:from-fuchsia-950/50 dark:to-amber-950/30 border-fuchsia-400 dark:border-fuchsia-500 shadow-lg shadow-fuchsia-500/15 ring-2 ring-fuchsia-400/40'
                    : isOpened
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-800/50 opacity-85'
                    : 'bg-slate-50 dark:bg-slate-50/60 dark:bg-neutral-950/50 border-slate-200 dark:border-neutral-800 opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${chest.gradient} flex items-center justify-center text-slate-900 dark:text-white shadow-sm ${
                        isAvailable ? 'animate-pulse' : isLocked ? 'grayscale opacity-60' : ''
                      }`}
                    >
                      {isLocked ? <Lock className="w-4 h-4" /> : <Gift className="w-5 h-5" />}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isAvailable
                          ? 'bg-fuchsia-500 text-slate-900 dark:text-white'
                          : isOpened
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-200 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400'
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                    {chest.type}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{chest.name}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">{chest.unlockHint}</p>
                  <p className="text-[11px] font-mono font-semibold text-slate-700 dark:text-neutral-300 mt-1.5">
                    {progressText}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-neutral-800">
                  <div className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    +{chest.xpReward} XP · +{chest.diamondReward} 💎
                  </div>
                  {isAvailable ? (
                    <button
                      onClick={() => handleOpenChest(chest.id)}
                      className="w-full py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-slate-900 dark:text-white shadow-sm transition-all"
                    >
                      Open Chest ✨
                    </button>
                  ) : isOpened ? (
                    <div className="w-full py-1.5 rounded-xl text-xs font-bold text-center bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                      Opened ✓
                    </div>
                  ) : (
                    <div className="w-full py-1.5 rounded-xl text-xs font-semibold text-center bg-slate-200/80 dark:bg-neutral-900 text-slate-500 dark:text-neutral-500 flex items-center justify-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>Locked</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievement Badge Gallery */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Achievement Badge Gallery</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              Collectible badges across Consistency, Academic, Learning, and Productivity.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BADGE_CATALOG.map((badge) => {
            const unlocked = gamification.unlockedBadges.find((ub) => ub.badgeId === badge.id);
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  unlocked
                    ? 'bg-amber-50/60 dark:bg-amber-950/15 border-amber-200 dark:border-amber-800/40'
                    : 'bg-slate-50 dark:bg-slate-50/60 dark:bg-neutral-950/50 border-slate-200 dark:border-neutral-800 opacity-70'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 flex items-center justify-center text-2xl shrink-0">
                  {unlocked ? badge.icon : <Lock className="w-4 h-4 text-slate-400 dark:text-neutral-600" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{badge.name}</h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 shrink-0">
                      {badge.rarity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">{badge.description}</p>
                  <div className="text-[10px] font-mono text-slate-400 dark:text-neutral-500 mt-1.5">
                    {badge.category} · +{badge.xpReward} XP · +{badge.diamondReward} 💎
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Reward History */}
      <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-500" />
          <span>Recent Reward History</span>
        </h3>
        {gamification.transactions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-neutral-400">Complete tasks or learning sessions to earn rewards.</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {gamification.transactions.slice(0, 12).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-neutral-950/60 border border-slate-200 dark:border-neutral-800 text-xs"
              >
                <span className="text-slate-700 dark:text-neutral-200 font-medium">{tx.reason}</span>
                <span
                  className={`font-mono font-bold ${
                    tx.type === 'xp' ? 'text-violet-600 dark:text-violet-400' : 'text-sky-600 dark:text-cyan-400'
                  }`}
                >
                  +{tx.amount} {tx.type === 'xp' ? 'XP' : '💎'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
