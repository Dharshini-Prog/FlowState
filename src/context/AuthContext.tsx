import React, { createContext, useContext, useEffect, useState } from 'react';
import { App } from '@capacitor/app';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured, fetchUserProfile, saveUserProfile, UserProfile } from '../services/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  needsOnboarding: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string; success?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error?: string; success?: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: string; success?: boolean }>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  completeOnboarding: () => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);


  // Handle Supabase email verification links opened by Android
useEffect(() => {
  let active = true;

  const handleDeepLink = async (url: string) => {
    try {
      const parsedUrl = new URL(url);

      if (
        parsedUrl.protocol !== 'com.dharshini.flowstate:' ||
        parsedUrl.hostname !== 'login-callback'
      ) {
        return;
      }

      const code = parsedUrl.searchParams.get('code');

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) {
          console.error('Email verification exchange failed:', error.message);
        } else {
          console.log('Email verification completed successfully!');
        }
      } else {
        const errorDescription = parsedUrl.searchParams.get('error_description');
        if (errorDescription) {
          console.error('Verification error:', errorDescription);
        }
      }
    } catch (error) {
      console.error('Deep link handling failed:', error);
    }
  };

  let listenerHandle: { remove: () => Promise<void> } | undefined;

  const setupListener = async () => {
    try {
      const handle = await App.addListener('appUrlOpen', ({ url }) => {
        if (active) {
          void handleDeepLink(url);
        }
      });

      if (!active) {
        await handle.remove();
        return;
      }

      listenerHandle = handle;

      // Handle links that launched the app from a closed state
      const launch = await App.getLaunchUrl();

      if (active && launch?.url) {
        await handleDeepLink(launch.url);
      }
    } catch (error) {
      console.error('Could not initialize deep link listener:', error);
    }
  };

  void setupListener();

  return () => {
    active = false;
    void listenerHandle?.remove();
  };
}, []);

  // Load initial session
  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        if (!configured) {
          setLoading(false);
          return;
        }

        const { data: { session: initialSession } } = await supabase.auth.getSession();
        if (mounted) {
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
          if (initialSession?.user) {
            await loadProfile(initialSession.user);
          }
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to initialize session:', err);
        if (mounted) setLoading(false);
      }
    }

    initAuth();

    // Listen to Auth State Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        await loadProfile(newSession.user);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  async function loadProfile(currentUser: User) {
    try {
      const fetched = await fetchUserProfile(currentUser.id);
      if (fetched) {
        setProfile(fetched);
      } else {
        // Fallback default profile from user metadata or defaults
        const metadataName = currentUser.user_metadata?.full_name;
        const defaultProfile: UserProfile = {
          id: currentUser.id,
          fullName: metadataName || 'FlowState Scholar',
          displayName: metadataName ? metadataName.split(' ')[0] : 'Scholar',
          role: 'college_student',
          totalSemesters: 8,
          currentSemester: 1,
          targetCgpa: 8.5,
          avatarEmoji: '🚀',
          onboardingCompleted: Boolean(currentUser.user_metadata?.onboarding_completed),
        };
        setProfile(defaultProfile);
      }
    } catch (e) {
      console.warn('Profile fetch warning:', e);
    }
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
  emailRedirectTo: 'com.dharshini.flowstate://login-callback',
  data: {
    full_name: fullName.trim(),
    display_name: fullName.trim().split(' ')[0],
    onboarding_completed: false,
  },
},
      });

      if (error) {
        return { error: error.message };
      }

      if (data.user) {
        const newProfile: UserProfile = {
          id: data.user.id,
          fullName: fullName.trim(),
          displayName: fullName.trim().split(' ')[0],
          role: 'college_student',
          totalSemesters: 8,
          currentSemester: 1,
          targetCgpa: 8.5,
          avatarEmoji: '🚀',
          onboardingCompleted: false,
        };
        setProfile(newProfile);
      }

      return { success: true };
    } catch (err) {
      return { error: (err as Error).message };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        return { error: error.message };
      }
      return { success: true };
    } catch (err) {
      return { error: (err as Error).message };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) {
        return { error: error.message };
      }
      return { success: true };
    } catch (err) {
      return { error: (err as Error).message };
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'User is not authenticated' };
    const merged = { ...(profile || { id: user.id }), ...updates, id: user.id };
    const res = await saveUserProfile(merged);
    if (res.success) {
      setProfile(merged as UserProfile);
    }
    return res;
  };

  const completeOnboarding = async (): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'User is not authenticated' };
    return await updateProfile({ onboardingCompleted: true });
  };

  const needsOnboarding = Boolean(user && (!profile || !profile.onboardingCompleted));

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isConfigured: configured,
        needsOnboarding,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateProfile,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
