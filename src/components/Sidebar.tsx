import React from 'react';
import {
  LayoutDashboard,
  Timer,
  CheckSquare,
  CalendarDays,
  CalendarRange,
  BookOpen,
  Code2,
  GraduationCap,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

export type ActivePage =
  | 'dashboard'
  | 'focus'
  | 'tasks'
  | 'weekly'
  | 'monthly'
  | 'courses'
  | 'skillrack'
  | 'academics'
  | 'rewards'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  setActivePage,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const { data, metrics } = useData();
  const { user, profile } = useAuth();

  const navItems: Array<{ id: ActivePage; label: string; icon: React.ReactNode; badge?: string | number }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'focus', label: 'Focus', icon: <Timer className="w-5 h-5" /> },
    {
      id: 'tasks',
      label: 'Tasks',
      icon: <CheckSquare className="w-5 h-5" />,
      badge: metrics.todayTasksTotal > 0 ? `${metrics.todayTasksCompleted}/${metrics.todayTasksTotal}` : undefined,
    },
    { id: 'weekly', label: 'Weekly Planner', icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'monthly', label: 'Monthly Planner', icon: <CalendarRange className="w-5 h-5" /> },
    { id: 'courses', label: 'All Courses', icon: <BookOpen className="w-5 h-5" />, badge: data.courses.length },
    {
      id: 'skillrack',
      label: 'Skillrack',
      icon: <Code2 className="w-5 h-5" />,
      badge: metrics.codingStreak > 0 ? `${metrics.codingStreak}d` : undefined,
    },
    {
      id: 'academics',
      label: 'Academics',
      icon: <GraduationCap className="w-5 h-5" />,
      badge: metrics.upcomingExamsCount > 0 ? `${metrics.upcomingExamsCount} exams` : undefined,
    },
    {
      id: 'rewards',
      label: 'Rewards & XP',
      icon: <Trophy className="w-5 h-5" />,
      badge: data.gamification ? `${data.gamification.diamonds} 💎` : undefined,
    },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const handleNavClick = (id: ActivePage) => {
    setActivePage(id);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Persistent Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen transition-all duration-300 ease-in-out flex flex-col justify-between border-r border-slate-200/80 dark:border-neutral-800/80 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md shadow-sm dark:shadow-none ${
          collapsed ? 'w-20' : 'w-64'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="flex items-center justify-between px-4 py-5 border-b border-slate-200/70 dark:border-neutral-800/60">
            <button
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-3 text-left focus:outline-hidden"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-cyan-500 to-violet-500 p-0.5 flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
                <div className="w-full h-full bg-white dark:bg-neutral-950 rounded-[10px] flex items-center justify-center">
                  <span className="font-bold text-base bg-gradient-to-r from-emerald-500 to-cyan-500 bg-clip-text text-transparent">
                    FS
                  </span>
                </div>
              </div>
              {!collapsed && (
                <div>
                  <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                    FlowState
                    <span className="text-[10px] uppercase font-mono text-emerald-700 dark:text-emerald-400 tracking-wider bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40">
                      v2.0
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-neutral-400 truncate max-w-[140px]">
                    Productivity OS
                  </div>
                </div>
              )}
            </button>

            {/* Desktop Collapse Button */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex p-1.5 rounded-lg text-slate-400 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-neutral-900 border border-transparent hover:border-slate-200 dark:hover:border-neutral-800 transition-colors"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Exam Focus Mode Alert if active */}
          {data.examFocusMode && !collapsed && (
            <div className="mx-3 mt-3 p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/50 flex items-center gap-2 text-xs text-orange-700 dark:text-orange-300 font-medium">
              <ShieldAlert className="w-4 h-4 shrink-0 text-orange-500 dark:text-orange-400" />
              <span>Exam Focus Mode active</span>
            </div>
          )}

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-210px)]">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-xs'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-neutral-100 hover:bg-slate-100/80 dark:hover:bg-neutral-900/70 border border-transparent'
                  } ${collapsed ? 'justify-center' : 'justify-between'}`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <span className={isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-neutral-400'}>
                      {item.icon}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-md font-mono ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-neutral-900 text-slate-600 dark:text-neutral-400 border border-slate-200 dark:border-neutral-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info in sidebar */}
        <div className="p-3 border-t border-slate-200/60 dark:border-neutral-800/60 bg-slate-50/90 dark:bg-neutral-950/80 space-y-2">
          {!collapsed ? (
            <>
              {/* User Account Quick Info */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-neutral-900 border border-slate-200/70 dark:border-neutral-800">
                <div className="flex items-center gap-2 truncate">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0">
                    {profile?.avatarEmoji || '🚀'}
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-slate-800 dark:text-neutral-200 truncate">
                      {profile?.displayName || data.settings.displayName || 'Scholar'}
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-neutral-500 truncate">
                      {user?.email || 'Authenticated'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Coding Streak badge */}
              <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-900/50 border border-slate-200/60 dark:border-neutral-800/60">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400 mb-1">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-neutral-300">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    Coding Streak
                  </span>
                  <span className="font-mono text-emerald-400 font-semibold">{metrics.codingStreak} days</span>
                </div>
                <div className="text-[10px] text-slate-400 dark:text-neutral-500 italic">
                  &ldquo;Small steps every day lead to big changes.&rdquo;
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-1">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-sm font-bold">
                {profile?.avatarEmoji || '🚀'}
              </div>
              <div title={`Coding Streak: ${metrics.codingStreak} days`}>
                <Flame className="w-4 h-4 text-orange-400" />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
