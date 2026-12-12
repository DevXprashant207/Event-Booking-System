/**
 * Booking business logic.
 * Uses transactions/row locking to prevent overselling and to keep seat counts
 * consistent when bookings are created or cancelled.
 */
import { Prisma, BookingStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';

/** Converts Prisma Decimal booking total into a JSON-safe number. */
function serializeBooking(booking: {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: Prisma.Decimal;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return { ...booking, totalPrice: Number(booking.totalPrice) };
}

/** Atomically books tickets for a user if the event is active and seats remain. */
export async function bookTickets(userId: string, eventId: string, tickets: number) {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event || event.isDeleted) {
      throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
    }
    if (event.eventDateTime <= new Date()) {
      throw new AppError(409, 'EVENT_NOT_BOOKABLE', 'Past events cannot be booked');
    }

    // Atomic conditional seat decrement prevents overselling.
    const updated = await tx.event.updateMany({
      where: {
        id: eventId,
        availableSeats: { gte: tickets },
        isDeleted: false,
        eventDateTime: { gt: new Date() },
      },
      data: { availableSeats: { decrement: tickets } },
    });

    if (updated.count !== 1) {
      // Re-read after failed conditional update to return the most accurate conflict reason.
      const fresh = await tx.event.findUnique({ where: { id: eventId } });
      if (!fresh || fresh.isDeleted) throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
      if (fresh.eventDateTime <= new Date())
        throw new AppError(409, 'EVENT_NOT_BOOKABLE', 'Past events cannot be booked');
      throw new AppError(409, 'INSUFFICIENT_SEATS', 'Not enough seats available');
    }

    const totalPrice = event.ticketPrice.mul(tickets);
    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: BookingStatus.CONFIRMED,
      },
    });

    return serializeBooking(booking);
  });
}

/** Admin helper to increase both available and total seats for an event. */
export async function addSeats(eventId: string, seats: number) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event || event.isDeleted) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
  }

  const updated = await prisma.event.update({
    where: { id: eventId },
    data: {
      availableSeats: { increment: seats },
      totalSeats: { increment: seats },
    },
  });

  return { ...updated, ticketPrice: Number(updated.ticketPrice) };
}

/** Returns the current user's bookings with basic event details for display. */
export async function getMyBookings(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    orderBy: { bookedAt: 'desc' },
    include: {
      event: {
        select: {
          id: true,
          eventCode: true,
          name: true,
          venue: true,
          category: true,
          eventDateTime: true,
        },
      },
    },
  });

  return bookings.map((b) => ({ ...serializeBooking(b), event: b.event }));
}

/** Cancels a confirmed future booking and restores seats in the same transaction. */
export async function cancelBooking(userId: string, bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
    }
    if (booking.userId !== userId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only cancel your own booking');
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new AppError(409, 'BOOKING_ALREADY_CANCELLED', 'Booking is already cancelled');
    }
    if (booking.event.eventDateTime <= new Date()) {
      throw new AppError(
        409,
        'BOOKING_NOT_CANCELLABLE',
        'Booking cannot be cancelled after event start',
      );
    }

    // Guard status in update to prevent double-cancel races.
    const cancelled = await tx.booking.updateMany({
      where: { id: bookingId, userId, status: BookingStatus.CONFIRMED },
      data: { status: BookingStatus.CANCELLED, cancelledAt: new Date() },
    });
    if (cancelled.count !== 1) {
      throw new AppError(409, 'BOOKING_ALREADY_CANCELLED', 'Booking is already cancelled');
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: { availableSeats: { increment: booking.tickets } },
    });

    const updated = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!updated) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
    }
    return serializeBooking(updated);
  });
}
