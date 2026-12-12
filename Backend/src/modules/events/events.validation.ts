/** Zod schemas for event create/update/search params and payloads. */
import { z } from 'zod';

const isoDateString = z.string().datetime({ offset: true }).or(z.string().datetime());

export const createEventSchema = z.object({
  body: z.object({
    eventCode: z.string().trim().min(1).max(50),
    name: z.string().trim().min(1).max(200),
    venue: z.string().trim().min(1).max(200),
    category: z.string().trim().min(1).max(50),
    eventDateTime: isoDateString,
    ticketPrice: z.coerce.number().min(0),
    availableSeats: z.coerce.number().int().min(0),
  }),
});

export const updateEventSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z
    .object({
      eventCode: z.string().trim().min(1).max(50).optional(),
      name: z.string().trim().min(1).max(200).optional(),
      venue: z.string().trim().min(1).max(200).optional(),
      category: z.string().trim().min(1).max(50).optional(),
      eventDateTime: isoDateString.optional(),
      ticketPrice: z.coerce.number().min(0).optional(),
      availableSeats: z.coerce.number().int().min(0).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),
});

export const eventIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
});

export const searchEventsSchema = z.object({
  query: z
    .object({
      name: z.string().trim().min(1).optional(),
      venue: z.string().trim().min(1).optional(),
      category: z.string().trim().min(1).optional(),
      dateFrom: isoDateString.optional(),
      dateTo: isoDateString.optional(),
      minPrice: z.coerce.number().min(0).optional(),
      maxPrice: z.coerce.number().min(0).optional(),
    })
    .refine(
      (q) => {
        if (q.minPrice !== undefined && q.maxPrice !== undefined) return q.minPrice <= q.maxPrice;
        return true;
      },
      { message: 'minPrice cannot be greater than maxPrice', path: ['minPrice'] },
    )
    .refine(
      (q) => {
        if (q.dateFrom && q.dateTo) return new Date(q.dateFrom) <= new Date(q.dateTo);
        return true;
      },
      { message: 'dateFrom cannot be after dateTo', path: ['dateFrom'] },
    ),
});

export type CreateEventInput = z.infer<typeof createEventSchema>['body'];
export type UpdateEventInput = z.infer<typeof updateEventSchema>['body'];
export type SearchEventsQuery = z.infer<typeof searchEventsSchema>['query'];
