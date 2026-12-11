import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/authorize.middleware';
import {
  createEventSchema,
  eventIdParamSchema,
  searchEventsSchema,
  updateEventSchema,
} from './events.validation';
import * as controller from './events.controller';

export const eventsRouter = Router();

eventsRouter.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  validate(createEventSchema),
  controller.createEvent,
);
eventsRouter.get('/', controller.listEvents);
eventsRouter.get('/search', validate(searchEventsSchema), controller.searchEvents);
eventsRouter.get('/:id', validate(eventIdParamSchema), controller.getEventById);
eventsRouter.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  validate(updateEventSchema),
  controller.updateEvent,
);
eventsRouter.delete(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  validate(eventIdParamSchema),
  controller.deleteEvent,
);
