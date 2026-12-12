import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';

/** Role-based access guard. Requires `requireAuth` to have populated `req.user`. */
export function requireRole(...allowedRoles: Array<'USER' | 'ADMIN'>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
    }
    if (!allowedRoles.includes(role)) {
      // Authenticated but not permitted for this resource/action.
      return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
    }
    return next();
  };
}
