import React, { useState } from 'react';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  GraduationCap,
  Flame,
  Trophy,
  BookOpen,
  Calendar,
  CheckSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthLandingPage: React.FC = () => {
  const { signIn, signUp, resetPassword } = useAuth();
  const [view, setView] = useState<'welcome' | 'login' | 'signup' | 'forgot'>('welcome');

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const clearState = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setLoading(true);
    const res = await signIn(email.trim(), password);
    setLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !password) {
      setErrorMsg('Please enter email and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    const res = await signUp(email.trim(), password, fullName.trim());
    setLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setSuccessMsg('Account created successfully! Check your email for verification link or sign in.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    if (!email.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }
    setLoading(true);
    const res = await resetPassword(email.trim());
    setLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setSuccessMsg('Password reset instructions have been dispatched to your email.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#fdfbf7] via-[#f5effe] to-[#eaf7f5] dark:from-[#080c14] dark:via-[#0c121e] dark:to-[#080c14] text-slate-900 dark:text-neutral-100 flex flex-col justify-between selection:bg-emerald-500/20 selection:text-emerald-500">
      
      {/* Top Navbar Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-cyan-500 to-violet-500 p-0.5 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-white dark:bg-neutral-950 rounded-[14px] flex items-center justify-center">
              <span className="font-extrabold text-lg bg-gradient-to-r from-emerald-500 to-cyan-500 bg-clip-text text-transparent">
                FS
              </span>
            </div>
          </div>
          <div>
            <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white">
              FlowState
            </span>
            <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/20">
              v2.0
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {view !== 'login' && (
            <button
              onClick={() => {
                clearState();
                setView('login');
              }}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-neutral-200 hover:text-slate-950 dark:hover:text-white transition-colors"
            >
              Sign In
            </button>
          )}
          {view !== 'signup' && (
            <button
              onClick={() => {
                clearState();
                setView('signup');
              }}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 dark:text-white shadow-md shadow-emerald-500/15 transition-all"
            >
              Create Account
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 flex items-center justify-center">
        {view === 'welcome' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
            {/* Left Hero Column */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                <span>Personal Productivity & Learning OS</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 dark:text-white leading-[1.12]">
                Small steps every day lead to{' '}
                <span className="bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 bg-clip-text text-transparent">
                  big changes.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-neutral-300 max-w-xl leading-relaxed">
                FlowState is your all-in-one personal productivity platform designed for students and developers. Master university semesters, maintain daily coding streaks, and hit your peak focus.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <button
                  onClick={() => {
                    clearState();
                    setView('signup');
                  }}
                  className="px-6 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 dark:text-white shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <span>Start Your Journey Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    clearState();
                    setView('login');
                  }}
                  className="px-6 py-3.5 rounded-2xl text-sm font-bold bg-white/80 dark:bg-neutral-900/80 hover:bg-white dark:hover:bg-neutral-900 text-slate-800 dark:text-neutral-100 border border-slate-200 dark:border-neutral-800 shadow-sm transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center"
                >
                  <span>Sign In to Existing Account</span>
                </button>
              </div>

              {/* Feature Highlights Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-200/70 dark:border-neutral-800/80">
                <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-neutral-900/50 border border-slate-200/70 dark:border-neutral-800/80 shadow-xs">
                  <GraduationCap className="w-5 h-5 text-violet-500 mb-1.5" />
                  <div className="text-xs font-bold text-slate-900 dark:text-white">8 Semesters</div>
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400">CIE & CGPA Target</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-neutral-900/50 border border-slate-200/70 dark:border-neutral-800/80 shadow-xs">
                  <Flame className="w-5 h-5 text-orange-500 mb-1.5" />
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Coding Streaks</div>
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400">Skillrack & Practice</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-neutral-900/50 border border-slate-200/70 dark:border-neutral-800/80 shadow-xs">
                  <CheckSquare className="w-5 h-5 text-emerald-500 mb-1.5" />
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Smart Planners</div>
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400">Weekly & Monthly</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-neutral-900/50 border border-slate-200/70 dark:border-neutral-800/80 shadow-xs">
                  <Trophy className="w-5 h-5 text-amber-500 mb-1.5" />
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Gamified XP</div>
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400">Chests & Badges</div>
                </div>
              </div>
            </div>

            {/* Right Card / Interactive Preview */}
            <div className="lg:col-span-5 w-full flex justify-center">
              <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white/95 dark:bg-[#0d121c]/95 border border-slate-200 dark:border-neutral-800 shadow-2xl backdrop-blur-md space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-emerald-500 via-cyan-500 to-violet-500 p-0.5 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <div className="w-full h-full bg-white dark:bg-neutral-950 rounded-[14px] flex items-center justify-center">
                      <span className="font-extrabold text-xl bg-gradient-to-r from-emerald-500 to-cyan-500 bg-clip-text text-transparent">
                        FS
                      </span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Enter Your FlowState
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Join dedicated learners tracking productivity and personal growth.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => {
                      clearState();
                      setView('signup');
                    }}
                    className="w-full py-3 px-4 rounded-xl text-sm font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 dark:text-white shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      clearState();
                      setView('login');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-slate-800 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 transition-all cursor-pointer"
                  >
                    Sign In to Existing Account
                  </button>
                </div>

                <div className="pt-2 text-center border-t border-slate-100 dark:border-neutral-800/80">
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Protected by Supabase Auth with Row Level Security (RLS).
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Login Card Form */}
        {view === 'login' && (
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white/95 dark:bg-[#0d121c]/95 border border-slate-200 dark:border-neutral-800 shadow-2xl backdrop-blur-md space-y-5 animate-in fade-in zoom-in-95">
            <div>
              <button
                onClick={() => setView('welcome')}
                className="text-xs font-semibold text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white mb-2 flex items-center gap-1 cursor-pointer"
              >
                ← Back to Home
              </button>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Welcome Back</h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                Sign in to synchronize your academic tracks, tasks, and streaks.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="student@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      clearState();
                      setView('forgot');
                    }}
                    className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 dark:text-white shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In</span>}
              </button>
            </form>

            <div className="text-center pt-3 border-t border-slate-100 dark:border-neutral-800/80">
              <span className="text-xs text-slate-500 dark:text-neutral-400">
                Don&apos;t have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    clearState();
                    setView('signup');
                  }}
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline ml-1 cursor-pointer"
                >
                  Create one now
                </button>
              </span>
            </div>
          </div>
        )}

        {/* Sign Up Card Form */}
        {view === 'signup' && (
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white/95 dark:bg-[#0d121c]/95 border border-slate-200 dark:border-neutral-800 shadow-2xl backdrop-blur-md space-y-5 animate-in fade-in zoom-in-95">
            <div>
              <button
                onClick={() => setView('welcome')}
                className="text-xs font-semibold text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white mb-2 flex items-center gap-1 cursor-pointer"
              >
                ← Back to Home
              </button>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Create Account</h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                Start your journey with FlowState Personal Productivity OS.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="student@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Min 6 chars"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Repeat password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 dark:text-white shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign Up & Start</span>}
              </button>
            </form>

            <div className="text-center pt-3 border-t border-slate-100 dark:border-neutral-800/80">
              <span className="text-xs text-slate-500 dark:text-neutral-400">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    clearState();
                    setView('login');
                  }}
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline ml-1 cursor-pointer"
                >
                  Sign in to your account
                </button>
              </span>
            </div>
          </div>
        )}

        {/* Forgot Password Card Form */}
        {view === 'forgot' && (
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white/95 dark:bg-[#0d121c]/95 border border-slate-200 dark:border-neutral-800 shadow-2xl backdrop-blur-md space-y-5 animate-in fade-in zoom-in-95">
            <div>
              <button
                onClick={() => setView('login')}
                className="text-xs font-semibold text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white mb-2 flex items-center gap-1 cursor-pointer"
              >
                ← Back to Login
              </button>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Reset Password</h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                Enter your account email to receive a password recovery link.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="student@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 dark:text-white shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Send Reset Instructions</span>}
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-slate-200/60 dark:border-neutral-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-neutral-400 gap-2">
        <div>&copy; {new Date().getFullYear()} FlowState. All rights reserved.</div>
        <div className="flex items-center gap-4">
          <span className="italic font-medium text-emerald-600 dark:text-emerald-400">
            &ldquo;Small steps every day lead to big changes.&rdquo;
          </span>
        </div>
      </footer>
    </div>
  );
};
