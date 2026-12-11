import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const databaseUrl =
  process.env.DATABASE_URL_TEST ||
  'postgresql://postgres:postgres@localhost:5433/event_booking_test?schema=public';

const prisma = new PrismaClient({
  datasources: {
    db: { url: databaseUrl },
  },
});

describe('Database schema and constraints', () => {
  beforeAll(() => {
    execSync('npx prisma migrate deploy', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'pipe',
    });
  });

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('connects to the database', async () => {
    const result = await prisma.$queryRaw<Array<{ result: number }>>`SELECT 1 as result`;
    expect(Number(result[0]?.result)).toBe(1);
  });

  it('enforces unique user email', async () => {
    await prisma.user.create({
      data: {
        name: 'Jane Doe',
        email: 'jane@example.com',
        passwordHash: 'hashed-password',
        role: 'USER',
      },
    });

    await expect(
      prisma.user.create({
        data: {
          name: 'Jane Duplicate',
          email: 'jane@example.com',
          passwordHash: 'hashed-password-2',
          role: 'USER',
        },
      }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('enforces unique event code', async () => {
    await prisma.event.create({
      data: {
        eventCode: 'EVT-001',
        name: 'Concert',
        venue: 'Arena',
        category: 'concert',
        eventDateTime: new Date('2027-01-01T18:00:00Z'),
        ticketPrice: '100.00',
        totalSeats: 100,
        availableSeats: 100,
      },
    });

    await expect(
      prisma.event.create({
        data: {
          eventCode: 'EVT-001',
          name: 'Another Concert',
          venue: 'Hall',
          category: 'concert',
          eventDateTime: new Date('2027-02-01T18:00:00Z'),
          ticketPrice: '120.00',
          totalSeats: 50,
          availableSeats: 50,
        },
      }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('enforces booking foreign key relationships', async () => {
    await expect(
      prisma.booking.create({
        data: {
          userId: '00000000-0000-0000-0000-000000000000',
          eventId: '00000000-0000-0000-0000-000000000000',
          tickets: 1,
          totalPrice: '100.00',
          status: 'CONFIRMED',
        },
      }),
    ).rejects.toMatchObject({ code: 'P2003' });
  });

  it('creates a booking linked to user and event', async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Booker',
        email: 'booker@example.com',
        passwordHash: 'hashed-password',
        role: 'USER',
      },
    });

    const event = await prisma.event.create({
      data: {
        eventCode: 'EVT-BOOK-1',
        name: 'Show',
        venue: 'Theatre',
        category: 'theatre',
        eventDateTime: new Date('2027-03-01T18:00:00Z'),
        ticketPrice: '50.00',
        totalSeats: 10,
        availableSeats: 10,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: '100.00',
        status: 'CONFIRMED',
      },
    });

    expect(booking.userId).toBe(user.id);
    expect(booking.eventId).toBe(event.id);
    expect(booking.tickets).toBe(2);
    expect(booking.status).toBe('CONFIRMED');
  });

  it('fails safely on invalid enum/database values', async () => {
    await expect(
      prisma.user.create({
        data: {
          name: 'Bad Role',
          email: 'badrole@example.com',
          passwordHash: 'hashed-password',
          // @ts-expect-error intentional invalid role for DB/runtime safety test
          role: 'SUPERADMIN',
        },
      }),
    ).rejects.toBeTruthy();
  });
});
