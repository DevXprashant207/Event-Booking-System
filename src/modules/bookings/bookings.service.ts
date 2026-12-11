import { Prisma, BookingStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';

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
      // Re-read to distinguish race from insufficient seats (both map to insufficient seats here)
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
