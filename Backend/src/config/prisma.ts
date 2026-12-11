import { PrismaClient } from '@prisma/client';
import { loadEnv, type Env } from './env';

let cachedEnv: Env | null = null;
function getEnv(): Env {
  if (!cachedEnv) cachedEnv = loadEnv(process.env);
  return cachedEnv;
}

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

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma() as unknown as Record<string | symbol, unknown>;
    return client[prop];
  },
}) as PrismaClient;
