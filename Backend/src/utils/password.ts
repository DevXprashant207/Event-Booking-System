/** Password hashing/verification helpers using bcrypt. */
import bcrypt from 'bcrypt';
import { loadEnv, type Env } from '../config/env';

let cachedEnv: Env | null = null;
function getEnv(): Env {
  if (!cachedEnv) cachedEnv = loadEnv(process.env);
  return cachedEnv;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, getEnv().BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
