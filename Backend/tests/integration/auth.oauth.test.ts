import request from 'supertest';
import { testDatabaseUrl, prisma, migrateTestDb, resetDb, disconnectDb } from '../setup/db';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = testDatabaseUrl;
process.env.JWT_SECRET = 'test-secret-key-1234567890';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_SALT_ROUNDS = '10';
process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';
process.env.GOOGLE_CLIENT_SECRET = 'test-google-client-secret';
process.env.GOOGLE_CALLBACK_URL = 'http://localhost:3000/api/auth/google/callback';

import { createApp } from '../../src/app';

const app = createApp();

describe('Google OAuth', () => {
  const originalFetch = global.fetch;

  beforeAll(() => {
    migrateTestDb();
  });

  beforeEach(async () => {
    await resetDb();
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    global.fetch = originalFetch;
    await disconnectDb();
  });

  it('redirects to Google OAuth consent screen', async () => {
    const res = await request(app).get('/api/auth/google');
    expect(res.status).toBe(302);
    const location = res.headers.location as string;
    expect(location).toContain('https://accounts.google.com/o/oauth2/v2/auth');
    expect(location).toContain('client_id=test-google-client-id');
    expect(location).toContain(
      encodeURIComponent('http://localhost:3000/api/auth/google/callback'),
    );
    expect(location).toContain('scope=');
    expect(location).toContain('state=');
  });

  it('handles callback success and creates a USER', async () => {
    const start = await request(app).get('/api/auth/google');
    const location = start.headers.location as string;
    const state = new URL(location).searchParams.get('state');
    expect(state).toBeTruthy();

    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('oauth2.googleapis.com/token')) {
        return {
          ok: true,
          json: async () => ({ access_token: 'google-access-token' }),
        } as Response;
      }
      if (url.includes('openidconnect.googleapis.com/v1/userinfo')) {
        return {
          ok: true,
          json: async () => ({
            sub: 'google-sub-123',
            email: 'oauth@example.com',
            email_verified: true,
            name: 'OAuth User',
          }),
        } as Response;
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }) as typeof fetch;

    const res = await request(app).get(
      `/api/auth/google/callback?code=abc123&state=${encodeURIComponent(state!)}`,
    );
    expect(res.status).toBe(302);
    const cb = new URL(res.headers.location as string);
    expect(cb.origin + cb.pathname).toBe('http://localhost:5173/auth/callback');
    expect(cb.searchParams.get('token')).toBeNull();
    // HttpOnly auth cookie should be set
    const setCookie = res.headers['set-cookie'];
    const cookieStr = Array.isArray(setCookie) ? setCookie.join(';') : String(setCookie ?? '');
    expect(cookieStr).toContain('etbs_token=');

    const dbUser = await prisma.user.findUnique({ where: { email: 'oauth@example.com' } });
    expect(dbUser?.googleId).toBe('google-sub-123');
    expect(dbUser?.role).toBe('USER');
  });

  it('links existing local account when Google email is verified', async () => {
    await prisma.user.create({
      data: {
        name: 'Local User',
        email: 'linkme@example.com',
        passwordHash: 'hashed',
        role: 'USER',
      },
    });

    const start = await request(app).get('/api/auth/google');
    const state = new URL(start.headers.location as string).searchParams.get('state');

    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('oauth2.googleapis.com/token')) {
        return {
          ok: true,
          json: async () => ({ access_token: 'google-access-token' }),
        } as Response;
      }
      if (url.includes('userinfo')) {
        return {
          ok: true,
          json: async () => ({
            sub: 'google-sub-link',
            email: 'linkme@example.com',
            email_verified: true,
            name: 'Local User',
          }),
        } as Response;
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }) as typeof fetch;

    const res = await request(app).get(
      `/api/auth/google/callback?code=abc123&state=${encodeURIComponent(state!)}`,
    );
    expect(res.status).toBe(302);
    const cb = new URL(res.headers.location as string);
    expect(cb.pathname).toBe('/auth/callback');
    expect(cb.searchParams.get('token')).toBeNull();
    const setCookie = res.headers['set-cookie'];
    const cookieStr = Array.isArray(setCookie) ? setCookie.join(';') : String(setCookie ?? '');
    expect(cookieStr).toContain('etbs_token=');
    const dbUser = await prisma.user.findUnique({ where: { email: 'linkme@example.com' } });
    expect(dbUser?.googleId).toBe('google-sub-link');
    expect(dbUser?.role).toBe('USER');
  });

  it('rejects callback with invalid state', async () => {
    const res = await request(app).get('/api/auth/google/callback?code=abc123&state=bad-state');
    expect(res.status).toBe(302);
    const cb = new URL(res.headers.location as string);
    expect(cb.pathname).toBe('/login');
    expect(cb.searchParams.get('oauthError')).toBe('OAUTH_INVALID_STATE');
  });

  it('rejects callback when Google token exchange fails', async () => {
    const start = await request(app).get('/api/auth/google');
    const state = new URL(start.headers.location as string).searchParams.get('state');

    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('oauth2.googleapis.com/token')) {
        return { ok: false, json: async () => ({ error: 'invalid_grant' }) } as Response;
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }) as typeof fetch;

    const res = await request(app).get(
      `/api/auth/google/callback?code=bad&state=${encodeURIComponent(state!)}`,
    );
    expect(res.status).toBe(302);
    const cb = new URL(res.headers.location as string);
    expect(cb.pathname).toBe('/login');
    expect(cb.searchParams.get('oauthError')).toBe('OAUTH_AUTH_FAILED');
  });

  it('rejects callback when Google email is not verified', async () => {
    const start = await request(app).get('/api/auth/google');
    const state = new URL(start.headers.location as string).searchParams.get('state');

    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('oauth2.googleapis.com/token')) {
        return {
          ok: true,
          json: async () => ({ access_token: 'google-access-token' }),
        } as Response;
      }
      if (url.includes('userinfo')) {
        return {
          ok: true,
          json: async () => ({
            sub: 'google-sub-unverified',
            email: 'noverify@example.com',
            email_verified: false,
            name: 'No Verify',
          }),
        } as Response;
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }) as typeof fetch;

    const res = await request(app).get(
      `/api/auth/google/callback?code=abc123&state=${encodeURIComponent(state!)}`,
    );
    expect(res.status).toBe(302);
    const cb = new URL(res.headers.location as string);
    expect(cb.pathname).toBe('/login');
    expect(cb.searchParams.get('oauthError')).toBe('OAUTH_EMAIL_NOT_VERIFIED');
    const dbUser = await prisma.user.findUnique({ where: { email: 'noverify@example.com' } });
    expect(dbUser).toBeNull();
  });
});
