import { beforeEach, expect, it, vi } from 'vitest';
import { register, login, logout, getMe, adminCheck, googleAuthUrl } from '@/api/auth.api';
import { getMyBookings, cancelBooking } from '@/api/bookings.api';
import { addSeats, bookTickets, createEvent, deleteEvent, getEvent, listUpcomingEvents, searchEvents, updateEvent } from '@/api/events.api';
import { getHealth } from '@/api/health.api';

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('@/lib/api', () => ({ api: mocks }));
vi.mock('@/lib/env', () => ({ env: { apiBaseUrl: 'https://api.example.test' } }));

const user = { id: 'u1', name: 'Taylor', email: 'taylor@example.test', role: 'USER', createdAt: '2026-01-01' };
const event = { id: 'e1', eventCode: 'EVT-1', name: 'Live', venue: 'Hall', category: 'music' };
const booking = { id: 'b1', eventId: 'e1', tickets: 1, status: 'CONFIRMED' };

beforeEach(() => vi.clearAllMocks());

it('sends auth requests and unwraps their response payloads', async () => {
  const authPayload = { token: 'test-token', user };
  mocks.post.mockResolvedValue({ data: { data: authPayload } });
  mocks.get.mockResolvedValue({ data: { data: { user } } });

  await expect(register({ name: 'Taylor', email: user.email, password: 'test-password' })).resolves.toEqual(authPayload);
  expect(mocks.post).toHaveBeenLastCalledWith('/api/auth/register', { name: 'Taylor', email: user.email, password: 'test-password' });
  await expect(login({ email: user.email, password: 'test-password' })).resolves.toEqual(authPayload);
  expect(mocks.post).toHaveBeenLastCalledWith('/api/auth/login', { email: user.email, password: 'test-password' });
  await logout();
  expect(mocks.post).toHaveBeenLastCalledWith('/api/auth/logout');
  await expect(getMe()).resolves.toEqual({ user });
  await expect(adminCheck()).resolves.toEqual({ user });
  expect(mocks.get).toHaveBeenNthCalledWith(1, '/api/auth/me');
  expect(mocks.get).toHaveBeenNthCalledWith(2, '/api/auth/admin-check');
  expect(googleAuthUrl()).toBe('https://api.example.test/api/auth/google');
});

it('unwraps booking queries and cancellation responses', async () => {
  mocks.get.mockResolvedValue({ data: { data: { bookings: [booking] } } });
  mocks.post.mockResolvedValue({ data: { data: { booking } } });

  await expect(getMyBookings()).resolves.toEqual([booking]);
  expect(mocks.get).toHaveBeenCalledWith('/api/bookings/me');
  await expect(cancelBooking('b1')).resolves.toEqual(booking);
  expect(mocks.post).toHaveBeenCalledWith('/api/bookings/b1/cancel');
});

it('uses the expected endpoints and payloads for event search and management', async () => {
  mocks.get.mockImplementation(async (url: string) => ({
    data: { data: url === '/api/events/search' ? { events: [event] } : url === '/api/events/e1' ? { event } : { events: [event] } },
  }));
  mocks.post.mockResolvedValue({ data: { data: { event, booking } } });
  mocks.put.mockResolvedValue({ data: { data: { event } } });

  await expect(listUpcomingEvents()).resolves.toEqual([event]);
  await expect(searchEvents({ venue: 'Hall', category: 'music' })).resolves.toEqual([event]);
  expect(mocks.get).toHaveBeenCalledWith('/api/events/search', { params: { venue: 'Hall', category: 'music' } });
  await expect(getEvent('e1')).resolves.toEqual(event);
  await expect(createEvent({ eventCode: 'EVT-1', name: 'Live', venue: 'Hall', category: 'music', eventDateTime: '2030-01-01', ticketPrice: 10, availableSeats: 5 })).resolves.toEqual(event);
  await expect(updateEvent('e1', { name: 'Updated' })).resolves.toEqual(event);
  expect(mocks.put).toHaveBeenCalledWith('/api/events/e1', { name: 'Updated' });
  await deleteEvent('e1');
  expect(mocks.delete).toHaveBeenCalledWith('/api/events/e1');
  await expect(bookTickets('e1', { tickets: 2 })).resolves.toEqual(booking);
  expect(mocks.post).toHaveBeenCalledWith('/api/events/e1/book', { tickets: 2 });
  await expect(addSeats('e1', { seats: 10 })).resolves.toEqual(event);
  expect(mocks.post).toHaveBeenCalledWith('/api/events/e1/add-seats', { seats: 10 });
});

it('unwraps backend health status', async () => {
  mocks.get.mockResolvedValue({ data: { data: { status: 'ok' } } });
  await expect(getHealth()).resolves.toEqual({ status: 'ok' });
  expect(mocks.get).toHaveBeenCalledWith('/health');
});
