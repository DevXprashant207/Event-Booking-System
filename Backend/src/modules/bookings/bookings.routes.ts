/** Booking routes for user booking history/cancel and nested event booking actions. */
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/authorize.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './bookings.controller';
import { addSeatsSchema, bookTicketsSchema, bookingIdParamSchema } from './bookings.validation';

export const bookingsRouter = Router();

// Current user booking history / cancellation.
bookingsRouter.get('/me', requireAuth, controller.getMyBookings);
bookingsRouter.post(
  '/:id/cancel',
  requireAuth,
  validate(bookingIdParamSchema),
  controller.cancelBooking,
);

// Nested under /api/events in app mounting for the :id routes; also provide standalone router for /api/bookings
export const eventBookingRouter = Router({ mergeParams: true });
// Nested under /api/events/:id for booking and seat-management actions.
eventBookingRouter.post(
  '/:id/book',
  requireAuth,
  validate(bookTicketsSchema),
  controller.bookTickets,
);
eventBookingRouter.post(
  '/:id/add-seats',
  requireAuth,
  requireRole('ADMIN'),
  validate(addSeatsSchema),
  controller.addSeats,
);
