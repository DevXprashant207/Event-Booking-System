import { validateEnv } from '../../src/config/env';

describe('Environment configuration', () => {
  const baseEnv = {
    NODE_ENV: 'test',
    PORT: '3000',
    DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/event_booking_test?schema=public',
    JWT_SECRET: 'super-secret-key-for-tests-1234567890',
    JWT_EXPIRES_IN: '1h',
    BCRYPT_SALT_ROUNDS: '10',
    GOOGLE_CLIENT_ID: '',
    GOOGLE_CLIENT_SECRET: '',
    GOOGLE_CALLBACK_URL: 'http://localhost:3000/api/auth/google/callback',
    ADMIN_NAME: 'Admin',
    ADMIN_EMAIL: 'admin@example.com',
    ADMIN_PASSWORD: 'ChangeMe123!',
  };

  it('parses valid environment variables', () => {
    const env = validateEnv(baseEnv);

    expect(env.NODE_ENV).toBe('test');
    expect(env.PORT).toBe(3000);
    expect(env.BCRYPT_SALT_ROUNDS).toBe(10);
    expect(env.DATABASE_URL).toContain('postgresql://');
  });

  it('fails when required values are missing or invalid', () => {
    expect(() =>
      validateEnv({
        ...baseEnv,
        PORT: 'not-a-number',
        JWT_SECRET: 'short',
        DATABASE_URL: 'not-a-url',
      }),
    ).toThrow();
  });

  it('requires a same-origin HTTPS OAuth callback and strong JWT in production', () => {
    const production = {
      ...baseEnv,
      NODE_ENV: 'production',
      FRONTEND_URL: 'https://example.cloudfront.net',
      GOOGLE_CLIENT_ID: 'example-id',
      GOOGLE_CLIENT_SECRET: 'example-value',
      GOOGLE_CALLBACK_URL: 'https://example.cloudfront.net/api/auth/google/callback',
      JWT_SECRET: 'unique-local-test-value-over-thirty-two-characters',
    };
    expect(validateEnv(production).NODE_ENV).toBe('production');
    expect(() => validateEnv({ ...production, GOOGLE_CALLBACK_URL: 'http://localhost:3000/api/auth/google/callback' })).toThrow('same-origin HTTPS callback');
    expect(() => validateEnv({ ...production, JWT_SECRET: 'short' })).toThrow();
    expect(() => validateEnv({ ...production, JWT_SECRET: 'REPLACE_WITH_UNIQUE_RANDOM_VALUE_AT_LEAST_32_CHARACTERS' })).toThrow();
    expect(() => validateEnv({ ...production, GOOGLE_CLIENT_SECRET: 'REPLACE_ME' })).toThrow();
    expect(() => validateEnv({ ...production, DATABASE_URL: 'postgresql://postgres:REPLACE_ME@db:5432/event_booking' })).toThrow('example password');
    expect(validateEnv({ ...production, GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '', GOOGLE_CALLBACK_URL: '' }).NODE_ENV).toBe('production');
  });
});
