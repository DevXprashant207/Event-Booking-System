import { PrismaClient } from '@prisma/client';
import { loadEnv, type Env } from './env';

let cachedEnv: Env | null = null;

/** Lazily load and cache validated env to avoid reparsing on every Prisma access. */
function getEnv(): Env {
  if (!cachedEnv) cachedEnv = loadEnv(process.env);
  return cachedEnv;
}

/**
 * Returns a singleton Prisma client.
 * Reusing one client prevents exhausting database connections during dev/test reloads.
 */
export function getPrisma(): PrismaClient {
  const g = globalThis as unknown as { __prisma?: PrismaClient };
  if (!g.__prisma) {
    g.__prisma = new PrismaClient({
      datasources: {
        db: { url: getEnv().DATABASE_URL },
      },
    });
  }
  return g.__prisma;
}

// Proxy defers client creation until first actual property access.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma() as unknown as Record<string | symbol, unknown>;
    return client[prop];
  },
}) as PrismaClient;
