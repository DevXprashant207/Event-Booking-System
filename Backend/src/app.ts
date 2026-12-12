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

export function createApp() {
  const app = express();
  const env = loadEnv(process.env);

  const allowedOrigins = new Set([
    env.FRONTEND_URL?.replace(/\/$/, '') || 'http://localhost:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]);

  app.use(helmet());
  app.use(cors({
    origin(origin, cb) {
      // allow non-browser tools (no origin) and allowed frontend origins
      if (!origin || allowedOrigins.has(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  }));
  app.use(express.json());
  app.use(cookieParser());
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.get('/health', (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
      },
    });
  });

  app.get('/api-docs.json', (_req, res) => {
    res.status(200).json(openApiSpec);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use('/api/auth', authRouter);
  app.use('/api/events', eventBookingRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/bookings', bookingsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
