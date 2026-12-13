import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import cookieParser from 'cookie-parser';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { authRouter } from './modules/auth/auth.routes';
import { eventsRouter } from './modules/events/events.routes';
import { bookingsRouter, eventBookingRouter } from './modules/bookings/bookings.routes';
import { openApiSpec } from './docs/openapi';
import { loadEnv } from './config/env';
import { getPrisma } from './config/prisma';

export function createApp() {
  const app = express();
  const env = loadEnv(process.env);

  // Allow local frontend origins (and configured FRONTEND_URL) for cookie-based browser auth.
  const allowedOrigins = new Set([env.FRONTEND_URL.replace(/\/$/, '')]);
  if (env.NODE_ENV !== 'production') {
    allowedOrigins.add('http://localhost:5173');
    allowedOrigins.add('http://127.0.0.1:5173');
  }

  app.use(helmet());
  app.use(cors({
    origin(origin, cb) {
      // Allow non-browser clients (no Origin header) and trusted frontend origins.
      if (!origin || allowedOrigins.has(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true, // required for cross-origin cookie auth
  }));
  // Browser cookie mutations must originate from the configured site.
  app.use((req, res, next) => {
    if (env.NODE_ENV === 'production' && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const origin = req.headers.origin;
      if (origin && origin !== env.FRONTEND_URL.replace(/\/$/, '')) {
        res.status(403).json({ success: false, error: { code: 'FORBIDDEN_ORIGIN', message: 'Invalid request origin' } });
        return;
      }
    }
    next();
  });
  app.use(express.json());
  app.use(cookieParser()); // parses auth cookie for requireAuth/browser sessions
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? ':method :status :response-time ms' : 'dev', {
      skip: (req) => env.NODE_ENV === 'production' && req.path === '/health',
    }));
  }

  // Lightweight liveness endpoint for local/dev checks and uptime probes.
  app.get('/health', (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
      },
    });
  });
  // Deployment readiness includes the database; liveness remains independent.
  app.get('/ready', async (_req, res) => {
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      res.status(200).json({ success: true, data: { status: 'ready' } });
    } catch {
      res.status(503).json({ success: false, error: { code: 'NOT_READY', message: 'Service is not ready' } });
    }
  });

  // Serve OpenAPI spec and Swagger UI for API exploration/manual testing.
  app.get('/api-docs.json', (_req, res) => {
    res.status(200).json(openApiSpec);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  // Feature routers.
  app.use('/api/auth', authRouter);
  app.use('/api/events', eventBookingRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/bookings', bookingsRouter);

  // 404 + centralized error response formatting.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
