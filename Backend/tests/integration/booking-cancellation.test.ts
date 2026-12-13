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

async function book(userToken: string, eventId: string, tickets = 2) {
  return request(app)
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ tickets });
}

describe('Booking cancellation (Phase 6)', () => {
  beforeAll(() => {
    migrateTestDb();
  });
  beforeEach(async () => {
    await resetDb();
  }, 15000);
  afterAll(async () => {
    await disconnectDb();
  });

  it('allows booking owner to cancel before event start and restores seats exactly once', async () => {
    const { token } = await createUser('USER');
    const event = await createEvent({ totalSeats: 10, availableSeats: 10, ticketPrice: '50.00' });
    const bookingRes = await book(token, event.id, 2);
    expect(bookingRes.status).toBe(201);
    const bookingId = bookingRes.body.data.booking.id as string;

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.booking).toMatchObject({
      id: bookingId,
      status: 'CANCELLED',
    });
    expect(res.body.data.booking.cancelledAt).toEqual(expect.any(String));

    const dbBooking = await prisma.booking.findUnique({ where: { id: bookingId } });
    expect(dbBooking?.status).toBe('CANCELLED');
    expect(dbBooking?.cancelledAt).not.toBeNull();

    const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(dbEvent?.availableSeats).toBe(10); // restored exactly once
  });

  it("prevents another user from cancelling someone else's booking", async () => {
    const owner = await createUser('USER');
    const other = await createUser('USER');
    const event = await createEvent({ totalSeats: 10, availableSeats: 10 });
    const bookingRes = await book(owner.token, event.id, 2);
    const bookingId = bookingRes.body.data.booking.id as string;

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${other.token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');

    const dbBooking = await prisma.booking.findUnique({ where: { id: bookingId } });
    expect(dbBooking?.status).toBe('CONFIRMED');
    const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(dbEvent?.availableSeats).toBe(8);
  });

  it('does not allow admin to bypass booking ownership unless explicitly authorized', async () => {
    const owner = await createUser('USER');
    const admin = await createUser('ADMIN');
    const event = await createEvent({ totalSeats: 10, availableSeats: 10 });
    const bookingRes = await book(owner.token, event.id, 1);
    const bookingId = bookingRes.body.data.booking.id as string;

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');

    const dbBooking = await prisma.booking.findUnique({ where: { id: bookingId } });
    expect(dbBooking?.status).toBe('CONFIRMED');
  });

  it('rejects cancellation after event start', async () => {
    const { token } = await createUser('USER');
    const event = await createEvent({
      totalSeats: 10,
      availableSeats: 10,
      eventDateTime: new Date(Date.now() + 60 * 60 * 1000), // future for booking
    });
    const bookingRes = await book(token, event.id, 2);
    const bookingId = bookingRes.body.data.booking.id as string;

    // Move event to past after booking exists
    await prisma.event.update({
      where: { id: event.id },
      data: { eventDateTime: new Date(Date.now() - 60 * 60 * 1000) },
    });

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('BOOKING_NOT_CANCELLABLE');

    const dbBooking = await prisma.booking.findUnique({ where: { id: bookingId } });
    expect(dbBooking?.status).toBe('CONFIRMED');
    expect(dbBooking?.cancelledAt).toBeNull();
    const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(dbEvent?.availableSeats).toBe(8); // unchanged
  });

  it('rejects double cancellation', async () => {
    const { token } = await createUser('USER');
    const event = await createEvent({ totalSeats: 10, availableSeats: 10 });
    const bookingRes = await book(token, event.id, 3);
    const bookingId = bookingRes.body.data.booking.id as string;

    const first = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);
    expect(first.status).toBe(200);

    const second = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');

    const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(dbEvent?.availableSeats).toBe(10); // restored only once
  });

  it('keeps cancelled booking in booking history', async () => {
    const { token } = await createUser('USER');
    const event = await createEvent({ totalSeats: 10, availableSeats: 10 });
    const bookingRes = await book(token, event.id, 1);
    const bookingId = bookingRes.body.data.booking.id as string;

    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const me = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.bookings).toHaveLength(1);
    expect(me.body.data.bookings[0]).toMatchObject({ id: bookingId, status: 'CANCELLED' });
  });

  it('returns 404 for non-existent booking', async () => {
    const { token } = await createUser('USER');
    const res = await request(app)
      .post('/api/bookings/00000000-0000-0000-0000-000000000000/cancel')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  it('rejects unauthenticated cancellation', async () => {
    const res = await request(app).post(
      '/api/bookings/00000000-0000-0000-0000-000000000000/cancel',
    );
    expect(res.status).toBe(401);
  });

  it('does not modify state when cancellation fails (ownership failure)', async () => {
    const owner = await createUser('USER');
    const other = await createUser('USER');
    const event = await createEvent({ totalSeats: 10, availableSeats: 10 });
    const bookingRes = await book(owner.token, event.id, 4);
    const bookingId = bookingRes.body.data.booking.id as string;

    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${other.token}`)
      .expect(403);

    const dbBooking = await prisma.booking.findUnique({ where: { id: bookingId } });
    const dbEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(dbBooking?.status).toBe('CONFIRMED');
    expect(dbBooking?.cancelledAt).toBeNull();
    expect(dbEvent?.availableSeats).toBe(6);
  });
});
