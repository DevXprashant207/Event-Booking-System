import { adminSeedConfigFromEnv } from '../../prisma/seed';

describe('adminSeedConfigFromEnv', () => {
  it('requires an admin email and password instead of supplying defaults', () => {
    expect(() => adminSeedConfigFromEnv({})).toThrow(
      'ADMIN_EMAIL and ADMIN_PASSWORD are required to seed an admin',
    );
  });

  it('rejects a password shorter than the application minimum', () => {
    expect(() =>
      adminSeedConfigFromEnv({ ADMIN_EMAIL: 'admin@example.invalid', ADMIN_PASSWORD: 'short' }),
    ).toThrow('ADMIN_PASSWORD must be at least 8 characters');
  });

  it('returns only the explicitly configured seed identity', () => {
    expect(
      adminSeedConfigFromEnv({
        ADMIN_NAME: 'Local Admin',
        ADMIN_EMAIL: 'admin@example.invalid',
        ADMIN_PASSWORD: 'unit-test-only-password',
      }),
    ).toEqual({
      name: 'Local Admin',
      email: 'admin@example.invalid',
      password: 'unit-test-only-password',
    });
  });
});
