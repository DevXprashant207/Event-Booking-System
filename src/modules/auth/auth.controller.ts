import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as authService from './auth.service';
import * as googleOAuthService from './google-oauth.service';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  res.status(201).json({ success: true, data: result });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);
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

export const googleCallback = asyncHandler(async (req: Request, res: Response) => {
  const code = typeof req.query.code === 'string' ? req.query.code : undefined;
  const state = typeof req.query.state === 'string' ? req.query.state : undefined;
  const result = await googleOAuthService.handleGoogleCallback(code, state);
  res.status(200).json({ success: true, data: result });
});
