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
  return parsed.data;
}

/** Convenience wrapper for loading the current process environment. */
export function loadEnv(rawEnv: NodeJS.ProcessEnv = process.env): Env {
  return validateEnv(rawEnv);
}
