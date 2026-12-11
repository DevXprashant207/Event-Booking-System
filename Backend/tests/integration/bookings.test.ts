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

async function createEvent(
  overrides: Partial<{
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    eventDateTime: Date;
    ticketPrice: string;
    totalSeats: number;
    availableSeats: number;
    isDeleted: boolean;
  }> = {},
) {
  const n = Math.random().toString(36).slice(2, 8);
  return prisma.event.create({
    data: {
      eventCode: overrides.eventCode ?? `EVT-${n}`,
      name: overrides.name ?? 'Event',
      venue: overrides.venue ?? 'Venue',
      category: overrides.category ?? 'concert',
      eventDateTime: overrides.eventDateTime ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: overrides.ticketPrice ?? '100.00',
      totalSeats: overrides.totalSeats ?? 10,
      availableSeats: overrides.availableSeats ?? 10,
      isDeleted: overrides.isDeleted ?? false,
    },
  });
}

describe('Bookings module (Phase 5)', () => {
  beforeAll(() => {
    migrateTestDb();
  });
  beforeEach(async () => {
    await resetDb();
  });
  afterAll(async () => {
    await disconnectDb();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets successfully and stores booking', async () => {
      const { user, token } = await createUser('USER');
      const event = await createEvent({
        ticketPrice: '150.00',
        totalSeats: 10,
        availableSeats: 10,
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.booking).toMatchObject({
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        status: 'CONFIRMED',
      });
      expect(Number(res.body.data.booking.totalPrice)).toBe(300);
      expect(res.body.data.booking.id).toEqual(expect.any(String));
      expect(res.body.data.booking.bookedAt).toEqual(expect.any(String));

      const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(dbEvent?.availableSeats).toBe(8);

      const dbBooking = await prisma.booking.findUnique({
        where: { id: res.body.data.booking.id },
      });
      expect(dbBooking).not.toBeNull();
      expect(Number(dbBooking?.totalPrice)).toBe(300);
    });

    it('uses ticket price at booking time (snapshot)', async () => {
      const admin = await createUser('ADMIN');
      const { token } = await createUser('USER');
      const event = await createEvent({
        ticketPrice: '100.00',
        availableSeats: 10,
        totalSeats: 10,
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });
      expect(bookRes.status).toBe(201);

      // update event price after booking
      const upd = await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ ticketPrice: 999 });
      expect(upd.status).toBe(200);

      const booking = await prisma.booking.findUnique({
        where: { id: bookRes.body.data.booking.id },
      });
      expect(Number(booking?.totalPrice)).toBe(200);
    });

    it('rejects unauthenticated booking', async () => {
      const event = await createEvent();
      const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
      expect(res.status).toBe(401);
    });

    it('rejects missing tickets', async () => {
      const { token } = await createUser('USER');
      const event = await createEvent();
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({});
      expect(res.status).toBe(422);
      const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(dbEvent?.availableSeats).toBe(10);
    });

    it('rejects zero tickets', async () => {
      const { token } = await createUser('USER');
      const event = await createEvent();
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 0 });
      expect(res.status).toBe(422);
      expect((await prisma.event.findUnique({ where: { id: event.id } }))?.availableSeats).toBe(10);
    });

    it('rejects negative tickets', async () => {
      const { token } = await createUser('USER');
      const event = await createEvent();
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: -2 });
      expect(res.status).toBe(422);
    });

    it('rejects decimal tickets', async () => {
      const { token } = await createUser('USER');
      const event = await createEvent();
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1.5 });
      expect(res.status).toBe(422);
    });

    it('rejects booking when insufficient seats', async () => {
      const { token } = await createUser('USER');
      const event = await createEvent({ availableSeats: 2, totalSeats: 2 });
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 3 });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
      expect((await prisma.event.findUnique({ where: { id: event.id } }))?.availableSeats).toBe(2);
      expect(await prisma.booking.count()).toBe(0);
    });

    it('rejects booking past events', async () => {
      const { token } = await createUser('USER');
      const event = await createEvent({ eventDateTime: new Date(Date.now() - 60 * 60 * 1000) });
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_NOT_BOOKABLE');
      expect((await prisma.event.findUnique({ where: { id: event.id } }))?.availableSeats).toBe(10);
    });

    it('returns 404 for non-existent event', async () => {
      const { token } = await createUser('USER');
      const res = await request(app)
        .post('/api/events/00000000-0000-0000-0000-000000000000/book')
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });
      expect(res.status).toBe(404);
    });

    it('prevents overselling under concurrent requests', async () => {
      const event = await createEvent({ availableSeats: 5, totalSeats: 5, ticketPrice: '10.00' });
      const users = await Promise.all(Array.from({ length: 10 }, () => createUser('USER')));

      const results = await Promise.all(
        users.map((u) =>
          request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${u.token}`)
            .send({ tickets: 1 }),
        ),
      );

      const success = results.filter((r) => r.status === 201);
      const conflicts = results.filter((r) => r.status === 409);

      expect(success).toHaveLength(5);
      expect(conflicts).toHaveLength(5);

      const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(dbEvent?.availableSeats).toBe(0);
      const bookings = await prisma.booking.findMany({ where: { eventId: event.id } });
      expect(bookings).toHaveLength(5);
      expect(bookings.every((b) => b.status === 'CONFIRMED')).toBe(true);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats', async () => {
      const { token } = await createUser('ADMIN');
      const event = await createEvent({ availableSeats: 5, totalSeats: 10 });

      const res = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 3 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.event.availableSeats).toBe(8);
      expect(res.body.data.event.totalSeats).toBe(13);
    });

    it('rejects non-admin add seats', async () => {
      const { token } = await createUser('USER');
      const event = await createEvent();
      const res = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 3 });
      expect(res.status).toBe(403);
    });

    it('rejects invalid seats input', async () => {
      const { token } = await createUser('ADMIN');
      const event = await createEvent();
      const res = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 0 });
      expect(res.status).toBe(422);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only current user bookings', async () => {
      const u1 = await createUser('USER');
      const u2 = await createUser('USER');
      const event = await createEvent({ availableSeats: 10, totalSeats: 10, ticketPrice: '50.00' });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${u1.token}`)
        .send({ tickets: 1 });
      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${u2.token}`)
        .send({ tickets: 2 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${u1.token}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.bookings).toHaveLength(1);
      expect(res.body.data.bookings[0].userId).toBe(u1.user.id);
      expect(res.body.data.bookings[0].tickets).toBe(1);
    });

    it('rejects unauthenticated access', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });
  });
});
