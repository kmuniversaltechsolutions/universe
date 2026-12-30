import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  dark: boolean;
  toggleDark: () => void;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [dark, setDark] = useState(() => localStorage.getItem('campusorbit_dark') === 'true');

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('campusorbit_dark', String(dark));
  }, [dark]);

  useEffect(() => {
    const token = localStorage.getItem('campusorbit_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest<User>('/auth/me')
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem('campusorbit_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await apiRequest<{ access_token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('campusorbit_token', res.access_token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('campusorbit_token');
    setUser(null);
  };

  const toggleDark = () => setDark((prev) => !prev);

  return (
    <AuthContext.Provider value={{ user, loading, dark, toggleDark, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
