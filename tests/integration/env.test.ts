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
});
