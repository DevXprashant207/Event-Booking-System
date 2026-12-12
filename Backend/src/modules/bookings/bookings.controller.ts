/** Booking HTTP handlers; delegate business rules to the booking service. */
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as bookingsService from './bookings.service';

export const bookTickets = asyncHandler(async (req: Request, res: Response) => {
  const eventId = req.params.id as string;
  const { tickets } = req.body as { tickets: number };
  const booking = await bookingsService.bookTickets(req.user!.id, eventId, tickets);
  res.status(201).json({ success: true, data: { booking } });
});

export const addSeats = asyncHandler(async (req: Request, res: Response) => {
  const eventId = req.params.id as string;
  const { seats } = req.body as { seats: number };
  const event = await bookingsService.addSeats(eventId, seats);
  res.status(200).json({ success: true, data: { event } });
});

export const getMyBookings = asyncHandler(async (req: Request, res: Response) => {
  const bookings = await bookingsService.getMyBookings(req.user!.id);
  res.status(200).json({ success: true, data: { bookings } });
});

export const cancelBooking = asyncHandler(async (req: Request, res: Response) => {
  const bookingId = req.params.id as string;
  const booking = await bookingsService.cancelBooking(req.user!.id, bookingId);
  res.status(200).json({ success: true, data: { booking } });
});
