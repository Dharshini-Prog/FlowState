/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { FocusTimerProvider } from './context/FocusTimerContext';
import { Sidebar, ActivePage } from './components/Sidebar';
import { Header } from './components/Header';
import { NotificationBanner } from './components/NotificationBanner';
import { AuthLandingPage } from './components/AuthLandingPage';
import { OnboardingWizard } from './components/OnboardingWizard';

import { DashboardView } from './views/DashboardView';
import { FocusTimerView } from './views/FocusTimerView';
import { TasksView } from './views/TasksView';
import { WeeklyPlannerView } from './views/WeeklyPlannerView';
import { MonthlyPlannerView } from './views/MonthlyPlannerView';
import { CoursesView } from './views/CoursesView';
import { SkillrackView } from './views/SkillrackView';
import { AcademicsView } from './views/AcademicsView';
import { RewardsView } from './views/RewardsView';
import { AnalyticsView } from './views/AnalyticsView';
import { SettingsView } from './views/SettingsView';

/**
 * AppLayout: Rendered strictly for authenticated users.
 * Displays Sidebar, Header, Dashboard, Planners, and all protected views.
 */
function AppLayout() {
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdfbf7] via-[#f6f2ff] to-[#eefaf6] text-slate-900 dark:from-[#090d12] dark:via-[#0d111a] dark:to-[#090d12] dark:text-neutral-100 flex flex-col md:flex-row antialiased transition-colors duration-200 selection:bg-emerald-500/20 selection:text-emerald-600 dark:selection:text-emerald-300">
      {/* Persistent Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileNavOpen}
        setMobileOpen={setMobileNavOpen}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* App Header */}
        <Header
          activePage={activePage}
          setActivePage={setActivePage}
          setMobileOpen={setMobileNavOpen}
        />

        {/* View Content Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activePage === 'dashboard' && <DashboardView setActivePage={setActivePage} />}
          {activePage === 'focus' && <FocusTimerView />}
          {activePage === 'tasks' && <TasksView />}
          {activePage === 'weekly' && <WeeklyPlannerView />}
          {activePage === 'monthly' && <MonthlyPlannerView />}
          {activePage === 'courses' && <CoursesView />}
          {activePage === 'skillrack' && <SkillrackView />}
          {activePage === 'academics' && <AcademicsView />}
          {activePage === 'rewards' && <RewardsView />}
          {activePage === 'analytics' && <AnalyticsView />}
          {activePage === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Session completion banner */}
      <NotificationBanner />
    </div>
  );
}

/**
 * AuthenticatedApp: Inner wrapper with Data & Timer providers when user is authenticated.
 */
function AuthenticatedApp() {
  const { data } = useData();
  const { needsOnboarding } = useAuth();

  // Sync theme preference to documentElement and localStorage
  useEffect(() => {
    const theme = data.settings.theme;
    localStorage.setItem('flowstate_theme', theme);

    const applyTheme = () => {
      const isDark =
        theme === 'dark' ||
        theme === 'dark-default' ||
        theme === 'oled' ||
        theme === 'charcoal' ||
        (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    applyTheme();

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [data.settings.theme]);

  // If user is authenticated but onboarding is incomplete, render the Onboarding Wizard
  if (needsOnboarding) {
    return <OnboardingWizard />;
  }

  return (
    <FocusTimerProvider>
      <AppLayout />
    </FocusTimerProvider>
  );
}

/**
 * AppRoot: Central Auth Guard & Router.
 * - Loading: Clean branded loading state without flickering sidebar.
 * - Unauthenticated: Full-screen AuthLandingPage (AuthLayout).
 * - Authenticated: AuthenticatedApp (AppLayout).
 */
function AppRoot() {
  const { user, loading } = useAuth();

  // 1. Initial Authentication Check Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d12] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 via-cyan-500 to-violet-500 p-0.5 flex items-center justify-center shadow-lg shadow-emerald-500/20 animate-pulse">
            <div className="w-full h-full bg-[#090d12] rounded-[14px] flex items-center justify-center">
              <span className="font-extrabold text-xl bg-gradient-to-r from-emerald-500 to-cyan-500 bg-clip-text text-transparent">
                FS
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-400 font-mono tracking-wide">
            Initializing FlowState...
          </p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated: Render AuthLandingPage exclusively (Zero Sidebar/AppLayout)
  if (!user) {
    return <AuthLandingPage />;
  }

  // 3. Authenticated: Render Data-provided AuthenticatedApp
  return (
    <DataProvider>
      <AuthenticatedApp />
    </DataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoot />
    </AuthProvider>
  );
}

/*hi guys*/ 