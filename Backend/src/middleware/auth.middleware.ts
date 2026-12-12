import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/prisma';
import { AUTH_COOKIE_NAME } from '../utils/authCookie';

/**
 * Requires a valid authenticated user.
 * Accepts either:
 * - Authorization: Bearer <token> (API clients/tests/backward compatibility)
 * - HttpOnly auth cookie (browser session across tabs)
 */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const bearer = header && header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
    const cookieToken = (req.cookies?.[AUTH_COOKIE_NAME] as string | undefined) || '';
    const token = bearer || cookieToken;
    if (!token) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token');
    }

    // Confirm the user still exists (deleted/invalid accounts cannot use stale tokens).
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token');
    }

    // Attach minimal identity for downstream authorization/handlers.
    req.user = { id: user.id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}
