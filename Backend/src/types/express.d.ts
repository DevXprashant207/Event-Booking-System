import type { Role } from '@prisma/client';

declare global {
  namespace Express {
    // Attached by requireAuth after token verification and user lookup.
    interface Request {
      user?: {
        id: string;
        role: Role;
      };
    }
  }
}

export {};
