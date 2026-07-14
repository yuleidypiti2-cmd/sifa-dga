import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isDemo: boolean;
  demoAdminMode: boolean;
  setDemoAdminMode: (v: boolean) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string, role: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function makeDemoProfile(email: string, role: UserProfile['role'] = 'collaborator'): UserProfile {
  if (role === 'contributor') {
    return {
      id: 'demo-contributor',
      full_name: 'Importadora del Caribe S.A.',
      email,
      role: 'contributor',
      employee_code: '1-32-12345-6',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  // Extract employee code from email (e.g. dga-2026-0042@aduanas.gob.do → DGA-2026-0042)
  const codeRaw = email.split('@')[0].toUpperCase();
  const employeeCode = codeRaw.startsWith('DGA-') ? codeRaw : 'DGA-2026-0042';

  return {
    id: 'demo-user',
    full_name: 'Yuleidy Martínez',
    email,
    role: 'collaborator',
    employee_code: employeeCode,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function makeDemoUser(email: string, id = 'demo-user'): User {
  return {
    id,
    email,
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString(),
  } as unknown as User;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [demoAdminMode, setDemoAdminMode] = useState(false);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('user_profiles')
      .select('*, department:departments(*)')
      .eq('id', userId)
      .maybeSingle();
    setProfile(data);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (isDemo || !user) return;
    await fetchProfile(user.id);
  }, [user, isDemo, fetchProfile]);

  useEffect(() => {
    if (isDemo) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        (async () => {
          await fetchProfile(session.user.id);
          setLoading(false);
        })();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile, isDemo]);

  const signIn = async (email: string, password: string) => {
    const lc = email.toLowerCase();
    if (lc.endsWith('@aduanas.gob.do')) {
      setUser(makeDemoUser(email, 'demo-user'));
      setProfile(makeDemoProfile(email, 'collaborator'));
      setIsDemo(true);
      return { error: null };
    }
    if (lc.endsWith('@contribuyente.dga.gob.do')) {
      setUser(makeDemoUser(email, 'demo-contributor'));
      setProfile(makeDemoProfile(email, 'contributor'));
      setIsDemo(true);
      return { error: null };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signUp = async (email: string, password: string, fullName: string, role: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      const { error: profileError } = await supabase.from('user_profiles').insert({
        id: data.user.id,
        full_name: fullName,
        email,
        role: role as UserProfile['role'],
      });
      if (profileError) return { error: profileError.message };
    }
    return { error: null };
  };

  const signOut = async () => {
    if (isDemo) {
      setUser(null);
      setProfile(null);
      setIsDemo(false);
      return;
    }
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isDemo, demoAdminMode, setDemoAdminMode, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
