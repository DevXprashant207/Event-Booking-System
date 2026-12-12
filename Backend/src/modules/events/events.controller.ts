/** Event HTTP handlers; map requests to event service calls and API responses. */
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as eventsService from './events.service';
import type { SearchEventsQuery } from './events.validation';

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventsService.createEvent(req.body);
  res.status(201).json({ success: true, data: { event } });
});

export const listEvents = asyncHandler(async (_req: Request, res: Response) => {
  const events = await eventsService.listUpcomingEvents();
  res.status(200).json({ success: true, data: { events } });
});

export const searchEvents = asyncHandler(async (req: Request, res: Response) => {
  const events = await eventsService.searchEvents(req.query as unknown as SearchEventsQuery);
  res.status(200).json({ success: true, data: { events } });
});

export const getEventById = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventsService.getEventById(req.params.id as string);
  res.status(200).json({ success: true, data: { event } });
});

export const updateEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventsService.updateEvent(req.params.id as string, req.body);
  res.status(200).json({ success: true, data: { event } });
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
  const result = await eventsService.deleteEvent(req.params.id as string);
  res.status(200).json({ success: true, data: result });
});
