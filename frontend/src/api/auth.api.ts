import { api } from '@/lib/api';
import type { User, AuthPayload } from '@/types/api';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

/** Creates a new user account (server also sets auth cookie). */
export async function register(input: RegisterInput): Promise<AuthPayload> {
  const res = await api.post<{ success: true; data: AuthPayload }>('/api/auth/register', input);
  return res.data.data;
}

/** Logs in with email/password (server also sets auth cookie). */
export async function login(input: LoginInput): Promise<AuthPayload> {
  const res = await api.post<{ success: true; data: AuthPayload }>('/api/auth/login', input);
  return res.data.data;
}

/** Clears server-side browser session cookie. */
export async function logout(): Promise<void> {
  await api.post('/api/auth/logout');
}

/** Returns the currently authenticated user from the cookie/bearer session. */
export async function getMe(): Promise<{ user: User }> {
  const res = await api.get<{ success: true; data: { user: User } }>('/api/auth/me');
  return res.data.data;
}

export async function adminCheck(): Promise<{ ok: boolean }> {
  const res = await api.get<{ success: true; data: { ok: boolean } }>('/api/auth/admin-check');
  return res.data.data;
}

/** Browser navigation endpoint that starts the Google OAuth redirect flow. */
export function googleAuthUrl(): string {
  return `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'}/api/auth/google`;
}
