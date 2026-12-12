import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '@/api/auth.api';
import type { User } from '@/types/api';
import { getApiErrorMessage } from '@/lib/api';
import { AuthContext, type AuthContextType } from './useAuthContext';

const AUTH_CHANNEL = 'etbs-auth';
const AUTH_STORAGE_KEY = 'etbs_auth_sync';

type AuthSyncMessage = { type: 'login' | 'logout'; at: number };

/** Broadcast auth changes to other open tabs (BroadcastChannel + localStorage fallback). */
function broadcastAuth(type: AuthSyncMessage['type']) {
  const msg: AuthSyncMessage = { type, at: Date.now() };
  try {
    const bc = new BroadcastChannel(AUTH_CHANNEL);
    bc.postMessage(msg);
    bc.close();
  } catch {
    // BroadcastChannel may be unavailable; storage event fallback below still works.
  }
  try {
    // Triggers the `storage` event in other tabs (same-origin).
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(msg));
  } catch {
    // Ignore storage failures (private mode/quota) and keep current-tab auth working.
  }
}

/**
 * App auth session provider.
 * Source of truth is the server session cookie + /api/auth/me (not sessionStorage).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const navigate = useNavigate();

  /** Re-fetch the current user from the server (used after OAuth callback/bootstrap flows). */
  const refreshUser = async () => {
    const { user: u } = await authApi.getMe();
    setUser(u);
  };

  useEffect(() => {
    let mounted = true;
    // Bootstrap session on first load/refresh using the HttpOnly cookie.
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

  // Cross-tab auth sync (login/logout in another tab updates this tab).
  useEffect(() => {
    const applyMessage = async (msg: AuthSyncMessage | null | undefined) => {
      if (!msg?.type) return;
      if (msg.type === 'logout') {
        setUser(null);
        // If the user is on a protected page, move them to login immediately.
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
      // Axios interceptor emits this when any request gets a 401.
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
      // Even if API logout fails, clear local auth state so the UI is not stuck.
    } finally {
      setUser(null);
      broadcastAuth('logout');
      navigate('/login', { replace: true });
    }
  };

  const value: AuthContextType = { user, isLoading, isAuthenticated: !!user, authError, register, login, logout, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
