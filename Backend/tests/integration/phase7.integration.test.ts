import request from 'supertest';
import bcrypt from 'bcrypt';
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
import { signAccessToken } from '../../src/utils/jwt';

const app = createApp();

async function createAdmin() {
  const email = `admin-${Date.now()}-${Math.random()}@example.com`;
  const user = await prisma.user.create({
    data: {
      name: 'Admin',
      email,
      passwordHash: await bcrypt.hash('AdminPass123!', 10),
      role: 'ADMIN',
    },
  });
  const token = signAccessToken({ sub: user.id, role: user.role });
  return { user, token, password: 'AdminPass123!' };
}

describe('Phase 7 - Integration & Security', () => {
  beforeAll(() => {
    migrateTestDb();
  });
  beforeEach(async () => {
    await resetDb();
  });
  afterAll(async () => {
    await disconnectDb();
  });

  it('completes end-to-end user journey: register -> login -> browse -> book -> view -> cancel', async () => {
    const admin = await createAdmin();
    const eventDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();

    const createEventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        eventCode: 'E2E-001',
        name: 'E2E Concert',
        venue: 'Main Hall',
        category: 'concert',
        eventDateTime: eventDate,
        ticketPrice: 250.5,
        availableSeats: 100,
      });
    expect(createEventRes.status).toBe(201);
    const eventId = createEventRes.body.data.event.id as string;

    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'E2E User',
      email: 'e2e@example.com',
      password: 'StrongPass123!',
    });
    expect(registerRes.status).toBe(201);
    expect(registerRes.body.data.user.role).toBe('USER');
    expect(registerRes.body.data.token).toEqual(expect.any(String));

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'e2e@example.com',
      password: 'StrongPass123!',
    });
    expect(loginRes.status).toBe(200);
    const userToken = loginRes.body.data.token as string;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('e2e@example.com');

    const listRes = await request(app).get('/api/events');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.events.some((e: { id: string }) => e.id === eventId)).toBe(true);

    const searchRes = await request(app).get(
      '/api/events/search?name=E2E&category=concert&minPrice=100&maxPrice=300',
    );
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.events).toHaveLength(1);

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });
    expect(bookRes.status).toBe(201);
    expect(bookRes.body.data.booking.status).toBe('CONFIRMED');
    expect(Number(bookRes.body.data.booking.totalPrice)).toBe(501);
    const bookingId = bookRes.body.data.booking.id as string;

    const myBookingsRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookingsRes.status).toBe(200);
    expect(myBookingsRes.body.data.bookings).toHaveLength(1);
    expect(myBookingsRes.body.data.bookings[0].id).toBe(bookingId);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('CANCELLED');

    const myBookingsAfter = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookingsAfter.body.data.bookings[0].status).toBe('CANCELLED');

    const eventAfter = await prisma.event.findUnique({ where: { id: eventId } });
    expect(eventAfter?.availableSeats).toBe(100);
  });

  it('completes admin journey: create/update/add-seats and admin-only enforcement', async () => {
    const admin = await createAdmin();
    const userRegister = await request(app).post('/api/auth/register').send({
      name: 'Normal',
      email: 'normal@example.com',
      password: 'StrongPass123!',
    });
    const userToken = userRegister.body.data.token as string;

    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        eventCode: 'ADM-001',
        name: 'Admin Event',
        venue: 'Hall A',
        category: 'conference',
        eventDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 100,
        availableSeats: 10,
      });
    expect(createRes.status).toBe(201);
    const eventId = createRes.body.data.event.id as string;

    const forbiddenCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        eventCode: 'ADM-002',
        name: 'Nope',
        venue: 'Hall B',
        category: 'conference',
        eventDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 100,
        availableSeats: 10,
      });
    expect(forbiddenCreate.status).toBe(403);

    const updateRes = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Admin Event Updated', ticketPrice: 120 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.event.name).toBe('Admin Event Updated');

    const addSeatsRes = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 5 });
    expect(addSeatsRes.status).toBe(200);
    expect(addSeatsRes.body.data.event.availableSeats).toBe(15);
    expect(addSeatsRes.body.data.event.totalSeats).toBe(15);

    const forbiddenAddSeats = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 5 });
    expect(forbiddenAddSeats.status).toBe(403);

    // user can book after seats added
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });
    expect(bookRes.status).toBe(201);
    expect(Number(bookRes.body.data.booking.totalPrice)).toBe(360); // uses updated price 120

    const eventAfter = await prisma.event.findUnique({ where: { id: eventId } });
    expect(eventAfter?.availableSeats).toBe(12);
  });

  it('blocks unauthorized access and protects sensitive data', async () => {
    const admin = await createAdmin();
    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        eventCode: 'SEC-001',
        name: 'Secure Event',
        venue: 'Vault',
        category: 'conference',
        eventDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 50,
        availableSeats: 10,
      });
    const eventId = eventRes.body.data.event.id as string;

    const noAuthBook = await request(app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });
    expect(noAuthBook.status).toBe(401);

    const noAuthMe = await request(app).get('/api/auth/me');
    expect(noAuthMe.status).toBe(401);

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer bad.token.value');
    expect(badToken.status).toBe(401);

    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Sec User',
      email: 'sec@example.com',
      password: 'StrongPass123!',
    });
    expect(registerRes.status).toBe(201);
    expect(JSON.stringify(registerRes.body)).not.toContain('passwordHash');
    expect(JSON.stringify(registerRes.body)).not.toContain('StrongPass123!');
  });

  it('handles invalid and malicious inputs safely', async () => {
    const admin = await createAdmin();

    // malformed JSON
    const malformed = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');
    expect([400, 422]).toContain(malformed.status);
    expect(malformed.body.success).toBe(false);

    // SQLi-like search input should not break DB; Prisma parameterizes queries
    const sqli = await request(app).get("/api/events/search?name=' OR 1=1 --");
    expect(sqli.status).toBe(200);
    expect(Array.isArray(sqli.body.data.events)).toBe(true);

    // invalid UUID params
    const badUuid = await request(app)
      .post('/api/events/not-a-uuid/book')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ tickets: 1 });
    expect(badUuid.status).toBe(422);

    // invalid booking payload types
    const badPayload = await request(app)
      .post('/api/events/00000000-0000-0000-0000-000000000000/book')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ tickets: 'two' });
    expect(badPayload.status).toBe(422);

    // XSS-like content is stored as plain data, not executed; API should still validate/handle normally
    const xss = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        eventCode: 'XSS-001',
        name: '<script>alert(1)</script>',
        venue: 'Hall <img onerror=alert(1)>',
        category: 'conference',
        eventDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 10,
        availableSeats: 10,
      });
    expect(xss.status).toBe(201);
    expect(xss.body.data.event.name).toBe('<script>alert(1)</script>');
  });

  it('maintains DB integrity after failed and successful booking/cancellation flows', async () => {
    const admin = await createAdmin();
    const user1 = await request(app).post('/api/auth/register').send({
      name: 'U1',
      email: 'u1@example.com',
      password: 'StrongPass123!',
    });
    const user2 = await request(app).post('/api/auth/register').send({
      name: 'U2',
      email: 'u2@example.com',
      password: 'StrongPass123!',
    });
    const t1 = user1.body.data.token as string;
    const t2 = user2.body.data.token as string;

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        eventCode: 'INT-001',
        name: 'Integrity Event',
        venue: 'Hall',
        category: 'conference',
        eventDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 100,
        availableSeats: 3,
      });
    const eventId = eventRes.body.data.event.id as string;

    // failed booking (insufficient seats) should not mutate seats
    const failBook = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${t1}`)
      .send({ tickets: 5 });
    expect(failBook.status).toBe(409);

    const ok1 = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${t1}`)
      .send({ tickets: 2 });
    expect(ok1.status).toBe(201);
    const ok2 = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${t2}`)
      .send({ tickets: 1 });
    expect(ok2.status).toBe(201);

    const failNoSeats = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${t2}`)
      .send({ tickets: 1 });
    expect(failNoSeats.status).toBe(409);

    const bookingId = ok1.body.data.booking.id as string;
    const cancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${t1}`);
    expect(cancel.status).toBe(200);

    // wrong user cannot cancel other's booking
    const wrongCancel = await request(app)
      .post(`/api/bookings/${ok2.body.data.booking.id}/cancel`)
      .set('Authorization', `Bearer ${t1}`);
    expect(wrongCancel.status).toBe(403);

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    const bookings = await prisma.booking.findMany({
      where: { eventId },
      orderBy: { createdAt: 'asc' },
    });
    const confirmedSeats = bookings
      .filter((b) => b.status === 'CONFIRMED')
      .reduce((s, b) => s + b.tickets, 0);
    const cancelledSeats = bookings
      .filter((b) => b.status === 'CANCELLED')
      .reduce((s, b) => s + b.tickets, 0);

    expect(event?.totalSeats).toBe(3);
    expect(event?.availableSeats).toBe(2); // 3 -1 confirmed +2 restored? wait: 3 total, booked2+1=3 sold, cancelled 2 => available 2
    expect(confirmedSeats).toBe(1);
    expect(cancelledSeats).toBe(2);
    expect(bookings).toHaveLength(2);
  });

  it('enforces OAuth callback security checks', async () => {
    // missing code -> redirect to frontend login with stable error code (no raw leak)
    const missingCode = await request(app).get('/api/auth/google/callback?state=abc');
    expect(missingCode.status).toBe(302);
    expect(new URL(missingCode.headers.location as string).searchParams.get('oauthError')).toBe('OAUTH_INVALID_REQUEST');

    // invalid state
    const badState = await request(app).get('/api/auth/google/callback?code=abc&state=invalid');
    expect(badState.status).toBe(302);
    expect(new URL(badState.headers.location as string).searchParams.get('oauthError')).toBe('OAUTH_INVALID_STATE');

    // start gives state and redirect points to configured callback
    const start = await request(app).get('/api/auth/google');
    expect(start.status).toBe(302);
    const location = start.headers.location as string;
    const state = new URL(location).searchParams.get('state');
    expect(state).toBeTruthy();
    expect(location).toContain(
      'redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fgoogle%2Fcallback',
    );
  });
});
