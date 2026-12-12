/** Event API client wrappers (public list/detail and admin CRUD actions). */
import { api } from '@/lib/api';
import type { EventItem } from '@/types/api';

export interface SearchEventsParams {
  name?: string;
  venue?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDateTime: string;
  ticketPrice: number;
  availableSeats: number;
}

export interface UpdateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  eventDateTime?: string;
  ticketPrice?: number;
  availableSeats?: number;
}

export interface BookTicketsInput {
  tickets: number;
}

export interface AddSeatsInput {
  seats: number;
}

export async function listUpcomingEvents(): Promise<EventItem[]> {
  const res = await api.get<{ success: true; data: { events: EventItem[] } }>('/api/events');
  return res.data.data.events;
}

export async function searchEvents(params: SearchEventsParams): Promise<EventItem[]> {
  const res = await api.get<{ success: true; data: { events: EventItem[] } }>('/api/events/search', {
    params,
  });
  return res.data.data.events;
}

export async function getEvent(id: string): Promise<EventItem> {
  const res = await api.get<{ success: true; data: { event: EventItem } }>(`/api/events/${id}`);
  return res.data.data.event;
}

export async function createEvent(input: CreateEventInput): Promise<EventItem> {
  const res = await api.post<{ success: true; data: { event: EventItem } }>('/api/events', input);
  return res.data.data.event;
}

export async function updateEvent(id: string, input: UpdateEventInput): Promise<EventItem> {
  const res = await api.put<{ success: true; data: { event: EventItem } }>(`/api/events/${id}`, input);
  return res.data.data.event;
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/api/events/${id}`);
}

export async function bookTickets(eventId: string, input: BookTicketsInput) {
  const res = await api.post<{ success: true; data: { booking: unknown } }>(
    `/api/events/${eventId}/book`,
    input,
  );
  return res.data.data.booking;
}

export async function addSeats(eventId: string, input: AddSeatsInput) {
  const res = await api.post<{ success: true; data: { event: EventItem } }>(
    `/api/events/${eventId}/add-seats`,
    input,
  );
  return res.data.data.event;
}