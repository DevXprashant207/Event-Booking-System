/** JWT helpers for signing and verifying access tokens. */
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { loadEnv, type Env } from '../config/env';

export interface JwtPayload {
  sub: string;
  role: 'USER' | 'ADMIN';
}

let cachedEnv: Env | null = null;
function getEnv(): Env {
  if (!cachedEnv) cachedEnv = loadEnv(process.env);
  return cachedEnv;
}

export function signAccessToken(payload: JwtPayload): string {
  const env = getEnv();
  const options = { expiresIn: env.JWT_EXPIRES_IN } as SignOptions;
  return jwt.sign(payload, env.JWT_SECRET as Secret, options);
}

export function verifyAccessToken(token: string): JwtPayload {
  const env = getEnv();
  const decoded = jwt.verify(token, env.JWT_SECRET as Secret);
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    !('sub' in decoded) ||
    !('role' in decoded)
  ) {
    throw new Error('Invalid token payload');
  }
  const payload = decoded as jwt.JwtPayload & { sub?: unknown; role?: unknown };
  if (typeof payload.sub !== 'string' || (payload.role !== 'USER' && payload.role !== 'ADMIN')) {
    throw new Error('Invalid token payload');
  }
  return { sub: payload.sub, role: payload.role };
}
