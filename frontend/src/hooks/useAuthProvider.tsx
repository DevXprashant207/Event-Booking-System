import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '@/api/auth.api';
import type { User } from '@/types/api';
import { getApiErrorMessage } from '@/lib/api';
import { AuthContext, type AuthContextType } from './useAuthContext';

const AUTH_CHANNEL = 'etbs-auth';
const AUTH_STORAGE_KEY = 'etbs_auth_sync';

type AuthSyncMessage = { type: 'login' | 'logout'; at: number };

function broadcastAuth(type: AuthSyncMessage['type']) {
  const msg: AuthSyncMessage = { type, at: Date.now() };
  try {
    const bc = new BroadcastChannel(AUTH_CHANNEL);
    bc.postMessage(msg);
    bc.close();
  } catch {
    // ignore
  }
  try {
    // storage event fallback for cross-tab sync
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(msg));
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const navigate = useNavigate();

  const refreshUser = async () => {
    const { user: u } = await authApi.getMe();
    setUser(u);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { user: u } = await authApi.getMe();
        if (mounted) setUser(u);
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Cross-tab auth sync (login/logout in another tab updates this tab)
  useEffect(() => {
    const applyMessage = async (msg: AuthSyncMessage | null | undefined) => {
      if (!msg?.type) return;
      if (msg.type === 'logout') {
        setUser(null);
        // If on protected page, router guard will redirect; also nudge to login for clarity
        if (window.location.pathname.startsWith('/bookings') || window.location.pathname.startsWith('/admin')) {
          navigate('/login', { replace: true });
        }
        return;
      }
      if (msg.type === 'login') {
        try {
          const { user: u } = await authApi.getMe();
          setUser(u);
        } catch {
          setUser(null);
        }
      }
    };

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel(AUTH_CHANNEL);
      bc.onmessage = (ev: MessageEvent<AuthSyncMessage>) => { void applyMessage(ev.data); };
    } catch {
      bc = null;
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key !== AUTH_STORAGE_KEY || !e.newValue) return;
      try { void applyMessage(JSON.parse(e.newValue) as AuthSyncMessage); } catch { /* ignore */ }
    };
    const onUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('auth:unauthorized', onUnauthorized as EventListener);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('auth:unauthorized', onUnauthorized as EventListener);
      bc?.close();
    };
  }, [navigate]);

  const register = async (input: { name: string; email: string; password: string }) => {
    setAuthError(null);
    try {
      const { user: u } = await authApi.register(input);
      setUser(u);
      broadcastAuth('login');
      navigate('/', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setAuthError(msg);
      throw err;
    }
  };

  const login = async (input: { email: string; password: string }) => {
    setAuthError(null);
    try {
      const { user: u } = await authApi.login(input);
      setUser(u);
      broadcastAuth('login');
      navigate('/', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setAuthError(msg);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // even if request fails, clear local auth state
    } finally {
      setUser(null);
      broadcastAuth('logout');
      navigate('/login', { replace: true });
    }
  };

  const value: AuthContextType = { user, isLoading, isAuthenticated: !!user, authError, register, login, logout, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
