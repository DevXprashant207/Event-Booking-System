/**
 * Auth business logic (registration, login, current-user lookup).
 * Controllers stay thin; this module owns credential checks and token issuance.
 */
import { Prisma, Role, AuthProvider } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import { hashPassword, verifyPassword } from '../../utils/password';
import { signAccessToken } from '../../utils/jwt';
import type { LoginInput, RegisterInput } from './auth.validation';

/** Maps a Prisma user record to the safe public shape returned by the API. */
function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/** Registers a local USER account, hashes the password, and returns a JWT + public user. */
export async function registerUser(input: RegisterInput) {
  const email = input.email.toLowerCase();
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
        role: Role.USER, // enforce USER; never trust client role
        authProvider: AuthProvider.LOCAL,
      },
    });

    const token = signAccessToken({ sub: user.id, role: user.role });
    return { token, user: toPublicUser(user) };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new AppError(409, 'DUPLICATE_EMAIL', 'Email is already registered');
    }
    throw err;
  }
}

/** Validates email/password credentials and returns a JWT + public user. */
export async function loginUser(input: LoginInput) {
  const email = input.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // Use a single auth error to avoid leaking which part of the credentials was wrong.
  if (!user || !user.passwordHash) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const token = signAccessToken({ sub: user.id, role: user.role });
  return { token, user: toPublicUser(user) };
}

/** Loads the authenticated user for /me; rejects stale tokens for deleted users. */
export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token');
  }
  return toPublicUser(user);
}
