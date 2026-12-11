import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

export const testDatabaseUrl =
  process.env.DATABASE_URL_TEST ||
  'postgresql://postgres:postgres@localhost:5433/event_booking_test?schema=public';

export const prisma = new PrismaClient({
  datasources: { db: { url: testDatabaseUrl } },
});

export function migrateTestDb() {
  execSync('npx prisma migrate deploy', {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
    stdio: 'pipe',
  });
}

export async function resetDb() {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export async function disconnectDb() {
  await prisma.$disconnect();
}
