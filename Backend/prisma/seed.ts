import { PrismaClient, Role, AuthProvider } from '@prisma/client';
import bcrypt from 'bcrypt';

export interface AdminSeedConfig {
  name: string;
  email: string;
  password: string;
}

export async function seedAdmin(prisma: PrismaClient, config: AdminSeedConfig): Promise<void> {
  const email = config.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    // Never promote a self-registered account by matching the configured email.
    if (existing.role !== Role.ADMIN) {
      throw new Error('Configured admin email already belongs to a non-admin account');
    }
    return;
  }

  const passwordHash = await bcrypt.hash(config.password, 10);

  await prisma.user.create({
    data: {
      name: config.name,
      email,
      passwordHash,
      role: Role.ADMIN,
      authProvider: AuthProvider.LOCAL,
    },
  });
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to run seed');
  }
  if (process.env.NODE_ENV === 'production' && (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD)) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required to seed production');
  }

  const prisma = new PrismaClient();
  try {
    const name = process.env.ADMIN_NAME || 'System Admin';
    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

    if (password.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters');
    }

    await seedAdmin(prisma, { name, email, password });
    console.log(`Admin seed completed for ${email.toLowerCase()}`);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
}
