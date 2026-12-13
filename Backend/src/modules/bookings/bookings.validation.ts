/** Zod schemas for booking route params and request bodies. */
import { z } from 'zod';

export const eventIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
});

export const bookingIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
});

export const bookTicketsSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    tickets: z
      .number({ error: (issue) => issue.input === undefined ? 'tickets is required' : 'tickets must be a number' })
      .int('tickets must be an integer')
      .min(1, 'tickets must be at least 1'),
  }),
});

export const addSeatsSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    seats: z
      .number({ error: (issue) => issue.input === undefined ? 'seats is required' : 'seats must be a number' })
      .int('seats must be an integer')
      .min(1, 'seats must be at least 1'),
  }),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>['body'];
export type AddSeatsInput = z.infer<typeof addSeatsSchema>['body'];
