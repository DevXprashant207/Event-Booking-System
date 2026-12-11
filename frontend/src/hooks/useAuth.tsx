import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '@/api/auth.api';
import type { User } from '@/types/api';
import { tokenStore } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = tokenStore.get();
      if (!token) {
        if (mounted) setIsLoading(false);
        return;
      }
      try {
        const { user: u } = await authApi.getMe();
        if (mounted) setUser(u);
      } catch {
        if (mounted) tokenStore.clear();
        if (mounted) navigate('/login', { replace: true });
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [navigate]);

  const register = async (input: { name: string; email: string; password: string }) => {
    const { token, user: u } = await authApi.register(input);
    tokenStore.set(token);
    setUser(u);
    navigate('/', { replace: true });
  };

  const login = async (input: { email: string; password: string }) => {
    const { token, user: u } = await authApi.login(input);
    tokenStore.set(token);
    setUser(u);
    navigate('/', { replace: true });
  };

  const logout = () => {
    tokenStore.clear();
    setUser(null);
    navigate('/login', { replace: true });
  };

  const refreshUser = async () => {
    const { user: u } = await authApi.getMe();
    setUser(u);
  };

  const value = { user, isLoading, isAuthenticated: !!user, register, login, logout, refreshUser };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}