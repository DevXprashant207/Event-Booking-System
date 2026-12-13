import type { Response } from 'express';
import type { Env } from '../config/env';
import jwt from 'jsonwebtoken';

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
    maxAge: undefined as number | undefined,
  };
}

/** Sets the auth cookie after successful login/register/OAuth callback. */
export function setAuthCookie(res: Response, token: string, env: Env) {
  const decoded = jwt.decode(token);
  const expiresAt = decoded && typeof decoded === 'object' ? decoded.exp : undefined;
  const maxAge = expiresAt ? Math.max(0, expiresAt * 1000 - Date.now()) : undefined;
  res.cookie(AUTH_COOKIE_NAME, token, { ...getAuthCookieOptions(env), maxAge });
}

/** Clears the auth cookie on logout (options must match cookie scope). */
export function clearAuthCookie(res: Response, env: Env) {
  const opts = getAuthCookieOptions(env);
  res.clearCookie(AUTH_COOKIE_NAME, { ...opts, maxAge: undefined });
}
