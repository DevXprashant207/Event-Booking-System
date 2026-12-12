import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { loadEnv } from '../../config/env';
import * as authService from './auth.service';
import * as googleOAuthService from './google-oauth.service';
import { clearAuthCookie, setAuthCookie } from '../../utils/authCookie';

/**
 * Resolve frontend URL for OAuth redirects.
 * Prefer explicit FRONTEND_URL env; fall back to local dev origin.
 */
function getFrontendBaseUrl(req: Request): string {
  const env = loadEnv(process.env);
  const configured = env.FRONTEND_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.includes('localhost:5173')) return origin.replace(/\/$/, '');
  return 'http://localhost:5173';
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const env = loadEnv(process.env);
  const result = await authService.registerUser(req.body);
  // Set HttpOnly session cookie for browser clients; token is also returned for API compatibility.
  setAuthCookie(res, result.token, env);
  res.status(201).json({ success: true, data: result });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const env = loadEnv(process.env);
  const result = await authService.loginUser(req.body);
  // Set HttpOnly session cookie for browser clients; token is also returned for API compatibility.
  setAuthCookie(res, result.token, env);
  res.status(200).json({ success: true, data: result });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.getCurrentUser(req.user!.id);
  res.status(200).json({ success: true, data: { user } });
});

export const adminCheck = asyncHandler(async (_req: Request, res: Response) => {
  res.status(200).json({ success: true, data: { ok: true } });
});

export const googleStart = asyncHandler(async (_req: Request, res: Response) => {
  const state = googleOAuthService.createGoogleOAuthState();
  const url = googleOAuthService.buildGoogleAuthUrl(state);
  res.redirect(302, url);
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  const env = loadEnv(process.env);
  clearAuthCookie(res, env);
  res.status(200).json({ success: true, data: { ok: true } });
});

/**
 * Google OAuth callback:
 * - on success: set auth cookie, redirect to frontend callback page (no token in URL)
 * - on failure: redirect to frontend login with a stable error code (no raw internal details)
 */
export const googleCallback = asyncHandler(async (req: Request, res: Response) => {
  const code = typeof req.query.code === 'string' ? req.query.code : undefined;
  const state = typeof req.query.state === 'string' ? req.query.state : undefined;

  try {
    const env = loadEnv(process.env);
    const result = await googleOAuthService.handleGoogleCallback(code, state);
    setAuthCookie(res, result.token, env);
    const frontend = getFrontendBaseUrl(req);
    // Frontend callback page calls /api/auth/me using the cookie to hydrate session state.
    res.redirect(302, new URL('/auth/callback', frontend).toString());
  } catch (err) {
    const frontend = getFrontendBaseUrl(req);
    const redirect = new URL('/login', frontend);
    // Keep redirect payload minimal/safe; frontend maps code to a friendly message.
    const codeValue = (err as { code?: string })?.code || 'OAUTH_AUTH_FAILED';
    redirect.searchParams.set('oauthError', codeValue);
    res.redirect(302, redirect.toString());
  }
});
