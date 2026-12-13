import { z } from 'zod';

// Central runtime config schema. Validation happens once at startup/load time.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .string()
    .min(1)
    .refine((v) => v.startsWith('postgresql://') || v.startsWith('postgres://'), {
      message: 'DATABASE_URL must be a PostgreSQL connection string',
    }),
  DATABASE_URL_TEST: z.string().optional(),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().min(1).default('1h'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(8).max(14).default(10),
  // OAuth vars are optional so non-OAuth local setups can still boot.
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),
  GOOGLE_CALLBACK_URL: z.string().url().optional().or(z.literal('')).default(''),
  FRONTEND_URL: z.string().url().optional().or(z.literal('')).default('http://localhost:5173'),
  // Seed-admin defaults are used by the Prisma seed script.
  ADMIN_NAME: z.string().optional().default('System Admin'),
  ADMIN_EMAIL: z.string().email().optional().default('admin@example.com'),
  ADMIN_PASSWORD: z.string().min(8).optional().default('ChangeMe123!'),
});

export type Env = z.infer<typeof envSchema>;

/** Parse and validate raw process env into a typed config object. */
export function validateEnv(rawEnv: NodeJS.ProcessEnv): Env {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  const env = parsed.data;
  if (env.NODE_ENV === 'production') {
    const errors: string[] = [];
    if (env.DATABASE_URL.includes('REPLACE_ME')) errors.push('DATABASE_URL must not contain the example password');
    if (env.JWT_SECRET.length < 32 || ['replace-with-a-long-random-secret', 'REPLACE_WITH_UNIQUE_RANDOM_VALUE_AT_LEAST_32_CHARACTERS'].includes(env.JWT_SECRET)) errors.push('JWT_SECRET must be a unique value of at least 32 characters');
    if (!env.FRONTEND_URL.startsWith('https://')) errors.push('FRONTEND_URL must use HTTPS');
    const googleConfigured = Boolean(env.GOOGLE_CLIENT_ID || env.GOOGLE_CLIENT_SECRET || env.GOOGLE_CALLBACK_URL);
    if (googleConfigured) {
      if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || env.GOOGLE_CLIENT_ID === 'REPLACE_ME' || env.GOOGLE_CLIENT_SECRET === 'REPLACE_ME') errors.push('Google OAuth requires both client ID and client secret');
      if (env.GOOGLE_CALLBACK_URL !== `${env.FRONTEND_URL.replace(/\/$/, '')}/api/auth/google/callback`) errors.push('GOOGLE_CALLBACK_URL must be the same-origin HTTPS callback');
    }
    if (errors.length) throw new Error(`Invalid production configuration: ${errors.join('; ')}`);
  }
  return env;
}

/** Convenience wrapper for loading the current process environment. */
export function loadEnv(rawEnv: NodeJS.ProcessEnv = process.env): Env {
  return validateEnv(rawEnv);
}
