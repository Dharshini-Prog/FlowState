import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';
import { FlowStateData } from '../types';

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://wvgjuykbjrqijjypxqcf.supabase.co';
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || 'sb_publishable_kBIv6U0EsTV6lk_cnzs7PQ_JSLUsnqN';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_URL.startsWith('http'));
}

// Singleton supabase client
export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export interface UserProfile {
  id: string;
  fullName: string;
  displayName: string;
  role: 'college_student' | 'school_student' | 'working_professional' | 'independent_learner';
  collegeName?: string;
  degree?: string;
  currentSemester?: number;
  totalSemesters?: number;
  targetCgpa?: number;
  avatarEmoji?: string;
  timeZone?: string;
  onboardingCompleted?: boolean;
}

/**
 * SQL Schema Migration script for user reference or execution in Supabase SQL editor.
 */
export const SUPABASE_FULL_SCHEMA_SQL = `-- ==============================================================================
-- FLOWSTATE DATABASE SCHEMA & ROW LEVEL SECURITY (RLS) POLICIES
-- Run this script in the Supabase SQL Editor (https://supabase.com/dashboard)
-- ==============================================================================

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  display_name TEXT,
  role TEXT DEFAULT 'college_student',
  college_name TEXT,
  degree TEXT,
  current_semester INT DEFAULT 1,
  total_semesters INT DEFAULT 8,
  target_cgpa NUMERIC(4,2) DEFAULT 8.50,
  avatar_emoji TEXT DEFAULT '🚀',
  time_zone TEXT DEFAULT 'UTC',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. FlowState User Data Document Store (complete state sync)
CREATE TABLE IF NOT EXISTS public.flowstate_user_data (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  payload JSONB NOT NULL,
  version INT DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flowstate_user_data ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- FlowState User Data Policies
DROP POLICY IF EXISTS "Users can view own flowstate data" ON public.flowstate_user_data;
CREATE POLICY "Users can view own flowstate data" ON public.flowstate_user_data FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own flowstate data" ON public.flowstate_user_data;
CREATE POLICY "Users can insert own flowstate data" ON public.flowstate_user_data FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own flowstate data" ON public.flowstate_user_data;
CREATE POLICY "Users can update own flowstate data" ON public.flowstate_user_data FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
`;

/**
 * Fetch the user's FlowState data payload from Supabase.
 */
export async function loadUserDataFromSupabase(userId: string): Promise<FlowStateData | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from('flowstate_user_data')
      .select('payload')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Supabase loadUserData note:', error.message);
      return null;
    }

    if (data && data.payload) {
      return data.payload as FlowStateData;
    }
    return null;
  } catch (err) {
    console.warn('Network error loading Supabase data:', err);
    return null;
  }
}

/**
 * Persist user's FlowState data payload to Supabase.
 */
export async function saveUserDataToSupabase(userId: string, data: FlowStateData): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured()) return { success: false, error: 'Supabase not configured' };
  try {
    const { error } = await supabase
      .from('flowstate_user_data')
      .upsert(
        {
          user_id: userId,
          payload: data,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    if (error) {
      console.warn('Supabase saveUserData notice:', error.message);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

/**
 * Fetch profile details for authenticated user from Supabase.
 * Checks both public.profiles table and supabase.auth user_metadata.
 */
export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    // 1. Try public.profiles table first
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      return {
        id: data.id,
        fullName: data.full_name,
        displayName: data.display_name,
        role: data.role,
        collegeName: data.college_name,
        degree: data.degree,
        currentSemester: data.current_semester,
        totalSemesters: data.total_semesters,
        targetCgpa: data.target_cgpa,
        avatarEmoji: data.avatar_emoji,
        timeZone: data.time_zone,
        onboardingCompleted: data.onboarding_completed,
      };
    }

    // 2. Fallback to Supabase Auth user metadata
    const { data: { user } } = await supabase.auth.getUser();
    if (user && user.id === userId && user.user_metadata) {
      const meta = user.user_metadata;
      return {
        id: userId,
        fullName: meta.full_name || 'FlowState Scholar',
        displayName: meta.display_name || (meta.full_name ? meta.full_name.split(' ')[0] : 'Scholar'),
        role: meta.role || 'college_student',
        collegeName: meta.college_name,
        degree: meta.degree,
        currentSemester: meta.current_semester || 1,
        totalSemesters: meta.total_semesters || 8,
        targetCgpa: meta.target_cgpa || 8.5,
        avatarEmoji: meta.avatar_emoji || '🚀',
        timeZone: meta.time_zone || 'UTC',
        onboardingCompleted: Boolean(meta.onboarding_completed),
      };
    }

    return null;
  } catch (err) {
    console.warn('fetchUserProfile error:', err);
    return null;
  }
}

/**
 * Upsert profile details for authenticated user.
 * Writes to Supabase Auth metadata and attempts public.profiles table.
 */
export async function saveUserProfile(profile: Partial<UserProfile> & { id: string }): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase is not configured' };
  }

  try {
    // 1. Always update Supabase Auth User Metadata (built-in, authenticated, 100% reliable)
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        full_name: profile.fullName,
        display_name: profile.displayName,
        role: profile.role,
        college_name: profile.collegeName,
        degree: profile.degree,
        current_semester: profile.currentSemester,
        total_semesters: profile.totalSemesters,
        target_cgpa: profile.targetCgpa,
        avatar_emoji: profile.avatarEmoji,
        time_zone: profile.timeZone,
        onboarding_completed: profile.onboardingCompleted,
      },
    });

    if (authError) {
      console.error('Supabase auth.updateUser error:', authError);
      return { success: false, error: authError.message };
    }

    // 2. Also try upserting to public.profiles table
    try {
      const { error: dbError } = await supabase
        .from('profiles')
        .upsert({
          id: profile.id,
          full_name: profile.fullName,
          display_name: profile.displayName,
          role: profile.role,
          college_name: profile.collegeName,
          degree: profile.degree,
          current_semester: profile.currentSemester,
          total_semesters: profile.totalSemesters,
          target_cgpa: profile.targetCgpa,
          avatar_emoji: profile.avatarEmoji,
          time_zone: profile.timeZone,
          onboarding_completed: profile.onboardingCompleted,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });

      if (dbError) {
        console.warn('Notice: public.profiles table sync:', dbError.message);
      }
    } catch (dbErr) {
      console.warn('Notice: public.profiles table sync exception:', dbErr);
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message || 'Failed to save profile' };
  }
}
