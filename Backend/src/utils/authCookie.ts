import type { Response } from 'express';
import type { Env } from '../config/env';

// Shared auth cookie name used by middleware (read) and auth controller (set/clear).
export const AUTH_COOKIE_NAME = 'etbs_token';

/**
 * Cookie settings for browser-session auth.
 * - httpOnly: prevents JS access to token (XSS mitigation)
 * - sameSite=lax: allows normal top-level OAuth redirects while limiting CSRF risk
 * - secure: only over HTTPS in production
 * - path=/ : cookie sent for all API routes
 */
export function getAuthCookieOptions(env: Env) {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax' as const,
    path: '/',
    // Browser-side expiry; actual auth validity is still enforced by JWT verification.
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

/** Sets the auth cookie after successful login/register/OAuth callback. */
export function setAuthCookie(res: Response, token: string, env: Env) {
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions(env));
}

/** Clears the auth cookie on logout (options must match cookie scope). */
export function clearAuthCookie(res: Response, env: Env) {
  const opts = getAuthCookieOptions(env);
  res.clearCookie(AUTH_COOKIE_NAME, { ...opts, maxAge: undefined });
}
