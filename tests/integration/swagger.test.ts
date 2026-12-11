import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.DATABASE_URL_TEST ||
  'postgresql://postgres:postgres@localhost:5433/event_booking_test?schema=public';
process.env.JWT_SECRET = 'test-secret-key-1234567890';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_SALT_ROUNDS = '10';

import { createApp } from '../../src/app';

describe('Swagger / OpenAPI docs', () => {
  const app = createApp();

  it('serves OpenAPI JSON', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toMatch(/^3\./);
    expect(res.body.info.title).toContain('Event Ticket Booking');
    expect(res.body.paths['/api/auth/register']).toBeDefined();
    expect(res.body.paths['/api/events/{id}/book']).toBeDefined();
  });

  it('serves Swagger UI', async () => {
    const res = await request(app).get('/api-docs/').redirects(1);
    expect(res.status).toBe(200);
    expect(res.text).toContain('Swagger UI');
  });
});
