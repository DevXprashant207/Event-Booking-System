import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import type { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './events.validation';

function serializeEvent(event: {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDateTime: Date;
  ticketPrice: Prisma.Decimal;
  totalSeats: number;
  availableSeats: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...event,
    ticketPrice: Number(event.ticketPrice),
  };
}

export async function createEvent(input: CreateEventInput) {
  try {
    const event = await prisma.event.create({
      data: {
        eventCode: input.eventCode.trim(),
        name: input.name.trim(),
        venue: input.venue.trim(),
        category: input.category.trim().toLowerCase(),
        eventDateTime: new Date(input.eventDateTime),
        ticketPrice: new Prisma.Decimal(input.ticketPrice),
        totalSeats: input.availableSeats,
        availableSeats: input.availableSeats,
      },
    });
    return serializeEvent(event);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new AppError(409, 'DUPLICATE_EVENT_CODE', 'Event code already exists');
    }
    throw err;
  }
}

export async function listUpcomingEvents() {
  const events = await prisma.event.findMany({
    where: { isDeleted: false, eventDateTime: { gt: new Date() } },
    orderBy: { eventDateTime: 'asc' },
  });
  return events.map(serializeEvent);
}

export async function searchEvents(query: SearchEventsQuery) {
  const where: Prisma.EventWhereInput = {
    isDeleted: false,
    eventDateTime: { gt: new Date() },
  };

  if (query.name) where.name = { contains: query.name, mode: 'insensitive' };
  if (query.venue) where.venue = { contains: query.venue, mode: 'insensitive' };
  if (query.category)
    where.category = { equals: query.category.toLowerCase(), mode: 'insensitive' };

  if (query.dateFrom || query.dateTo) {
    where.eventDateTime = {
      gt: query.dateFrom
        ? new Date(Math.max(new Date(query.dateFrom).getTime(), Date.now()))
        : new Date(),
      ...(query.dateTo ? { lte: new Date(query.dateTo) } : {}),
    };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.ticketPrice = {
      ...(query.minPrice !== undefined ? { gte: new Prisma.Decimal(query.minPrice) } : {}),
      ...(query.maxPrice !== undefined ? { lte: new Prisma.Decimal(query.maxPrice) } : {}),
    };
  }

  const events = await prisma.event.findMany({ where, orderBy: { eventDateTime: 'asc' } });
  return events.map(serializeEvent);
}

export async function getEventById(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || event.isDeleted) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
  }
  return serializeEvent(event);
}

export async function updateEvent(id: string, input: UpdateEventInput) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.isDeleted) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
  }

  const data: Prisma.EventUpdateInput = {};
  if (input.eventCode !== undefined) data.eventCode = input.eventCode.trim();
  if (input.name !== undefined) data.name = input.name.trim();
  if (input.venue !== undefined) data.venue = input.venue.trim();
  if (input.category !== undefined) data.category = input.category.trim().toLowerCase();
  if (input.eventDateTime !== undefined) data.eventDateTime = new Date(input.eventDateTime);
  if (input.ticketPrice !== undefined) data.ticketPrice = new Prisma.Decimal(input.ticketPrice);

  if (input.availableSeats !== undefined) {
    const sold = existing.totalSeats - existing.availableSeats;
    const nextTotal = input.availableSeats + sold;
    if (nextTotal < sold) {
      throw new AppError(422, 'VALIDATION_ERROR', 'availableSeats is invalid for current bookings');
    }
    data.availableSeats = input.availableSeats;
    data.totalSeats = nextTotal;
  }

  try {
    const updated = await prisma.event.update({ where: { id }, data });
    return serializeEvent(updated);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new AppError(409, 'DUPLICATE_EVENT_CODE', 'Event code already exists');
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
      throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
    }
    throw err;
  }
}

export async function deleteEvent(id: string) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.isDeleted) {
    throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
  }
  // Soft delete preserves booking history
  await prisma.event.update({ where: { id }, data: { isDeleted: true } });
  return { id };
}
