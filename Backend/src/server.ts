import 'dotenv/config';
import { createApp } from './app';
import { loadEnv } from './config/env';

// Validate environment at startup so the process fails fast on misconfiguration.
const env = loadEnv(process.env);
const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});

/** Gracefully stop accepting new connections before exiting. */
const shutdown = (signal: string) => {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
