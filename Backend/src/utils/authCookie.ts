import type { Response } from 'express';
import type { Env } from '../config/env';

export const AUTH_COOKIE_NAME = 'etbs_token';

export function getAuthCookieOptions(env: Env) {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax' as const,
    path: '/',
    // keep cookie roughly aligned with JWT lifetime; browser will also enforce expiry server-side via JWT
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function setAuthCookie(res: Response, token: string, env: Env) {
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions(env));
}

export function clearAuthCookie(res: Response, env: Env) {
  const opts = getAuthCookieOptions(env);
  res.clearCookie(AUTH_COOKIE_NAME, { ...opts, maxAge: undefined });
}
