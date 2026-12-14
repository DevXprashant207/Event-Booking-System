import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import bcrypt from 'bcrypt';
import { seedAdmin } from '../../prisma/seed';

const databaseUrl =
  process.env.DATABASE_URL_TEST ||
  'postgresql://postgres:postgres@localhost:5433/event_booking_test?schema=public';

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

describe('Database seed', () => {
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

  it('creates an admin user from env config', async () => {
    await seedAdmin(prisma, {
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'integration-only-password-9f3',
    });

    const admin = await prisma.user.findUnique({ where: { email: 'admin@example.com' } });
    expect(admin).not.toBeNull();
    expect(admin?.role).toBe('ADMIN');
    expect(admin?.name).toBe('System Admin');
    expect(admin?.passwordHash).toBeTruthy();
    const matches = await bcrypt.compare('integration-only-password-9f3', admin!.passwordHash!);
    expect(matches).toBe(true);
  });

  it('is idempotent (does not duplicate admin)', async () => {
    await seedAdmin(prisma, {
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'integration-only-password-9f3',
    });
    await seedAdmin(prisma, {
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'integration-only-password-9f3',
    });

    const admins = await prisma.user.findMany({ where: { email: 'admin@example.com' } });
    expect(admins).toHaveLength(1);
  });

  it('refuses to promote an existing user with the configured admin email', async () => {
    const user = await prisma.user.create({
      data: { name: 'Existing User', email: 'admin@example.com', passwordHash: 'existing-hash' },
    });
    await expect(seedAdmin(prisma, {
      name: 'System Admin', email: 'admin@example.com', password: 'integration-only-password-9f3',
    })).rejects.toThrow('non-admin account');
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).role).toBe('USER');
  });
});
