import 'dotenv/config';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { getPrisma } from './config/prisma';

// Validate environment at startup so the process fails fast on misconfiguration.
const env = loadEnv(process.env);
const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});

/** Gracefully stop accepting new connections before exiting. */
let shuttingDown = false;
const shutdown = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}, shutting down gracefully...`);
  const timeout = setTimeout(() => {
    console.error('Shutdown timed out');
    process.exit(1);
  }, 10000);
  timeout.unref();
  server.close(async () => {
    try {
      await getPrisma().$disconnect();
      clearTimeout(timeout);
      process.exit(0);
    } catch (error) {
      console.error('Database disconnect failed', error);
      process.exit(1);
    }
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
