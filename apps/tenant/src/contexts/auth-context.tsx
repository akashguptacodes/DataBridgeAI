'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { apiFetch } from '@/lib/api';

type AuthUser = {
  id: string;
  name: string;
  email: string;
  isPlatformAdmin: boolean;
  tenant: { id: string; name: string; slug: string } | null;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const getApiUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:5000/api/v1`;
  }
  return 'http://localhost:5000/api/v1';
};
const API_URL = getApiUrl();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const res = await apiFetch(`/auth/me`);
      if (res.ok) {
        const json = await res.json();
        const data = json.data || json;
        const tenantData = data.tenant ? { id: data.tenant.id, name: data.tenant.name, slug: data.tenant.slug } : null;
        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          isPlatformAdmin: data.user.isPlatformAdmin || false,
          tenant: tenantData,
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (email: string, password: string) => {
    const res = await apiFetch(`/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || err.error || 'Login failed');
    }

    await fetchMe();
  };

  const signup = async (data: { name: string; email: string; password: string }) => {
    const res = await apiFetch(`/auth/signup`, {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      if (err.errors && err.errors.length > 0) {
        throw new Error(err.errors[0].message);
      }
      throw new Error(err.message || err.error || 'Signup failed');
    }

    await fetchMe();
  };

  const logout = async () => {
    await apiFetch(`/auth/logout`, {
      method: 'POST',
    });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
