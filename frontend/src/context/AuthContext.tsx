import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/platformService';
import { supabase } from '../services/supabaseClient';
import type { AuthUser, UserRole } from '../types';

interface RegisterResult {
  user: AuthUser;
  requiresEmailConfirmation: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, expectedRole?: UserRole) => Promise<AuthUser>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    companyName?: string;
  }) => Promise<RegisterResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setUser(session?.user ? authService.mapSupabaseUserToAuthUser(session.user) : null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? authService.mapSupabaseUserToAuthUser(session.user) : null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string, expectedRole?: UserRole) => {
    const loggedInUser = await authService.login(email, password, expectedRole);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    companyName?: string;
  }) => {
    const result = await authService.register(payload);
    if (!result.requiresEmailConfirmation) {
      setUser(result.user);
    }
    return result;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
