import request from 'supertest';
import bcrypt from 'bcrypt';
import { testDatabaseUrl, prisma, migrateTestDb, resetDb, disconnectDb } from '../setup/db';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = testDatabaseUrl;
process.env.JWT_SECRET = 'test-secret-key-1234567890';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_SALT_ROUNDS = '10';

import { createApp } from '../../src/app';
import { signAccessToken } from '../../src/utils/jwt';

const app = createApp();

async function createUser(role: 'USER' | 'ADMIN' = 'USER') {
  const email = `${role.toLowerCase()}-${Date.now()}-${Math.random()}@example.com`;
  const user = await prisma.user.create({
    data: {
      name: role === 'ADMIN' ? 'Admin User' : 'Normal User',
      email,
      passwordHash: await bcrypt.hash('Password123!', 10),
      role,
    },
  });
  const token = signAccessToken({ sub: user.id, role: user.role });
  return { user, token };
}

function futureDate(days = 30) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function pastDate(days = 1) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

const baseEvent = {
  eventCode: 'EVT-001',
  name: 'Rock Concert',
  venue: 'City Arena',
  category: 'concert',
  eventDateTime: futureDate(10),
  ticketPrice: 1500.0,
  availableSeats: 500,
};

describe('Events module', () => {
  beforeAll(() => {
    migrateTestDb();
  });

  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await disconnectDb();
  });

  describe('POST /api/events', () => {
    it('allows admin to create an event', async () => {
      const { token } = await createUser('ADMIN');

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(baseEvent);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.event).toMatchObject({
        eventCode: 'EVT-001',
        name: 'Rock Concert',
        venue: 'City Arena',
        category: 'concert',
        availableSeats: 500,
      });
      expect(res.body.data.event.id).toEqual(expect.any(String));
    });

    it('rejects normal user creating event', async () => {
      const { token } = await createUser('USER');
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(baseEvent);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('rejects unauthenticated create', async () => {
      const res = await request(app).post('/api/events').send(baseEvent);
      expect(res.status).toBe(401);
    });

    it('rejects duplicate event code', async () => {
      const { token } = await createUser('ADMIN');
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(baseEvent);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...baseEvent, name: 'Other' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    });

    it('validates event payload', async () => {
      const { token } = await createUser('ADMIN');
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...baseEvent, eventCode: '', availableSeats: -1, ticketPrice: -5 });

      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/events', () => {
    it('lists upcoming events only', async () => {
      const { token } = await createUser('ADMIN');
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...baseEvent, eventCode: 'FUTURE-1', eventDateTime: futureDate(5) });
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          ...baseEvent,
          eventCode: 'PAST-1',
          name: 'Old Event',
          eventDateTime: futureDate(2),
        });

      // make one event past directly in DB
      await prisma.event.update({
        where: { eventCode: 'PAST-1' },
        data: { eventDateTime: new Date(pastDate(2)) },
      });

      const res = await request(app).get('/api/events');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toContain('FUTURE-1');
      expect(codes).not.toContain('PAST-1');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const { token } = await createUser('ADMIN');
      const events = [
        {
          ...baseEvent,
          eventCode: 'E1',
          name: 'Rock Concert',
          venue: 'City Arena',
          category: 'concert',
          ticketPrice: 100,
          eventDateTime: futureDate(10),
        },
        {
          ...baseEvent,
          eventCode: 'E2',
          name: 'Tech Conference',
          venue: 'Convention Center',
          category: 'conference',
          ticketPrice: 300,
          eventDateTime: futureDate(20),
        },
        {
          ...baseEvent,
          eventCode: 'E3',
          name: 'Football Match',
          venue: 'City Arena',
          category: 'sports',
          ticketPrice: 50,
          eventDateTime: futureDate(40),
        },
      ];
      for (const e of events) {
        await request(app).post('/api/events').set('Authorization', `Bearer ${token}`).send(e);
      }
      // past event should not appear
      await prisma.event.create({
        data: {
          eventCode: 'E-PAST',
          name: 'Old Rock',
          venue: 'City Arena',
          category: 'concert',
          eventDateTime: new Date(pastDate(3)),
          ticketPrice: 100,
          totalSeats: 10,
          availableSeats: 10,
        },
      });
    });

    it('filters by name', async () => {
      const res = await request(app).get('/api/events/search?name=rock');
      expect(res.status).toBe(200);
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toEqual(['E1']);
    });

    it('filters by venue', async () => {
      const res = await request(app).get('/api/events/search?venue=Convention');
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toEqual(['E2']);
    });

    it('filters by category', async () => {
      const res = await request(app).get('/api/events/search?category=sports');
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toEqual(['E3']);
    });

    it('filters by date range', async () => {
      const from = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString();
      const to = new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString();
      const res = await request(app).get(
        `/api/events/search?dateFrom=${encodeURIComponent(from)}&dateTo=${encodeURIComponent(to)}`,
      );
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toEqual(['E2']);
    });

    it('filters by price range', async () => {
      const res = await request(app).get('/api/events/search?minPrice=80&maxPrice=200');
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toEqual(['E1']);
    });

    it('filters by combined criteria', async () => {
      const res = await request(app).get(
        '/api/events/search?venue=City%20Arena&minPrice=60&maxPrice=150',
      );
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toEqual(['E1']);
    });

    it('excludes past events from search results', async () => {
      const res = await request(app).get('/api/events/search?name=Rock');
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).not.toContain('E-PAST');
    });
  });

  describe('PUT /api/events/:id', () => {
    it('allows admin to update event', async () => {
      const { token } = await createUser('ADMIN');
      const create = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(baseEvent);
      const id = create.body.data.event.id;

      const res = await request(app)
        .put(`/api/events/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Rock Concert', ticketPrice: 2000 });

      expect(res.status).toBe(200);
      expect(res.body.data.event.name).toBe('Updated Rock Concert');
      expect(Number(res.body.data.event.ticketPrice)).toBe(2000);
    });

    it('rejects normal user updating event', async () => {
      const admin = await createUser('ADMIN');
      const create = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(baseEvent);
      const id = create.body.data.event.id;
      const user = await createUser('USER');

      const res = await request(app)
        .put(`/api/events/${id}`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ name: 'Hack' });

      expect(res.status).toBe(403);
    });

    it('rejects updating event code to an existing code', async () => {
      const { token } = await createUser('ADMIN');
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(baseEvent);
      const second = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...baseEvent, eventCode: 'EVT-002', name: 'Second' });

      const res = await request(app)
        .put(`/api/events/${second.body.data.event.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ eventCode: 'EVT-001' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows admin to delete event (soft delete)', async () => {
      const { token } = await createUser('ADMIN');
      const create = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(baseEvent);
      const id = create.body.data.event.id;

      const res = await request(app)
        .delete(`/api/events/${id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const list = await request(app).get('/api/events');
      const codes = list.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).not.toContain('EVT-001');
    });

    it('rejects normal user deleting event', async () => {
      const admin = await createUser('ADMIN');
      const create = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${admin.token}`)
        .send(baseEvent);
      const id = create.body.data.event.id;
      const user = await createUser('USER');

      const res = await request(app)
        .delete(`/api/events/${id}`)
        .set('Authorization', `Bearer ${user.token}`);
      expect(res.status).toBe(403);
    });
  });
});
