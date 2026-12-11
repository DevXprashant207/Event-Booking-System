import request from 'supertest';
import jwt from 'jsonwebtoken';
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

describe('Auth module', () => {
  beforeAll(async () => {
    migrateTestDb();
  });

  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await disconnectDb();
  });

  describe('POST /api/auth/register', () => {
    it('registers a user and never exposes password hash', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'JANE@EXAMPLE.COM',
        password: 'StrongPass123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('jane@example.com');
      expect(res.body.data.user.role).toBe('USER');
      expect(res.body.data.user).not.toHaveProperty('passwordHash');
      expect(res.body.data.token).toEqual(expect.any(String));

      const dbUser = await prisma.user.findUnique({ where: { email: 'jane@example.com' } });
      expect(dbUser).not.toBeNull();
      expect(dbUser?.passwordHash).toBeTruthy();
      expect(dbUser?.passwordHash).not.toBe('StrongPass123!');
    });

    it('rejects duplicate email', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'StrongPass123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Jane 2',
        email: 'jane@example.com',
        password: 'StrongPass123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('DUPLICATE_EMAIL');
    });

    it('ignores/rejects attempts to self-register as ADMIN', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Hacker',
        email: 'hacker@example.com',
        password: 'StrongPass123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('USER');
      const dbUser = await prisma.user.findUnique({ where: { email: 'hacker@example.com' } });
      expect(dbUser?.role).toBe('USER');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'StrongPass123!',
      });
    });

    it('logs in with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'jane@example.com',
        password: 'StrongPass123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.email).toBe('jane@example.com');
    });

    it('rejects invalid password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'jane@example.com',
        password: 'WrongPassword123!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });

  describe('Protected routes / JWT / RBAC', () => {
    it('returns current user for valid token', async () => {
      const register = await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'StrongPass123!',
      });
      const token = register.body.data.token as string;

      const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe('jane@example.com');
    });

    it('rejects missing token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('rejects invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.token.here');
      expect(res.status).toBe(401);
    });

    it('rejects expired token', async () => {
      const expired = jwt.sign(
        { sub: '00000000-0000-0000-0000-000000000000', role: 'USER' },
        process.env.JWT_SECRET as string,
        { expiresIn: -10 },
      );
      const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
      expect(res.status).toBe(401);
    });

    it('blocks USER from ADMIN-only endpoint', async () => {
      const register = await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'StrongPass123!',
      });
      const token = register.body.data.token as string;

      const res = await request(app)
        .get('/api/auth/admin-check')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });
});
