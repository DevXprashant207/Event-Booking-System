import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { EventItem, Booking } from '@/types/api';
import { EventsPage } from '@/pages/EventsPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { BookingsPage } from '@/pages/BookingsPage';
import { AdminPage } from '@/pages/AdminPage';
import { renderWithClient } from '../utils/renderWithClient';

const mocks = vi.hoisted(() => ({
  listUpcomingEvents: vi.fn(),
  searchEvents: vi.fn(),
  getEvent: vi.fn(),
  bookTickets: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addSeats: vi.fn(),
  getMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
  authState: { isAuthenticated: true, isLoading: false, user: { role: 'USER' as 'USER' | 'ADMIN' } },
}));

vi.mock('@/api/events.api', () => ({
  listUpcomingEvents: mocks.listUpcomingEvents,
  searchEvents: mocks.searchEvents,
  getEvent: mocks.getEvent,
  bookTickets: mocks.bookTickets,
  createEvent: mocks.createEvent,
  updateEvent: mocks.updateEvent,
  deleteEvent: mocks.deleteEvent,
  addSeats: mocks.addSeats,
}));

vi.mock('@/api/bookings.api', () => ({
  getMyBookings: mocks.getMyBookings,
  cancelBooking: mocks.cancelBooking,
}));

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => mocks.authState }));

const event: EventItem = {
  id: 'event-1', eventCode: 'EVT-1', name: 'Summer Live', venue: 'City Center', category: 'music',
  eventDateTime: '2030-07-20T18:00:00.000Z', ticketPrice: 1250, totalSeats: 5, availableSeats: 3,
  isDeleted: false, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
};

const booking: Booking = {
  id: 'booking-1', userId: 'user-1', eventId: event.id, tickets: 2, totalPrice: 2500,
  status: 'CONFIRMED', bookedAt: '2026-01-01T00:00:00.000Z', cancelledAt: null,
  createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
  event: { id: event.id, eventCode: event.eventCode, name: event.name, venue: event.venue, category: event.category, eventDateTime: event.eventDateTime },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.listUpcomingEvents.mockResolvedValue([]);
  mocks.searchEvents.mockResolvedValue([]);
  mocks.getEvent.mockResolvedValue(event);
  mocks.bookTickets.mockResolvedValue({ id: 'booking-2' });
  mocks.createEvent.mockResolvedValue(event);
  mocks.updateEvent.mockResolvedValue(event);
  mocks.deleteEvent.mockResolvedValue(undefined);
  mocks.addSeats.mockResolvedValue(event);
  mocks.getMyBookings.mockResolvedValue([booking]);
  mocks.cancelBooking.mockResolvedValue({ ...booking, status: 'CANCELLED' });
  mocks.authState = { isAuthenticated: true, isLoading: false, user: { role: 'USER' } };
});

it('loads event results from venue, category, and date filters in the URL', async () => {
  renderWithClient([{ path: '/events', element: <EventsPage /> }], ['/events?venue=City+Center&category=music&dateFrom=2026-07-20']);

  await screen.findByText('No events found');
  expect(mocks.searchEvents).toHaveBeenCalledWith({
    name: undefined, venue: 'City Center', category: 'music', dateFrom: '2026-07-20', dateTo: undefined,
  });
});

it('submits trimmed event filters and lists matching results', async () => {
  const user = userEvent.setup();
  mocks.searchEvents.mockResolvedValue([event]);
  renderWithClient([{ path: '/events', element: <EventsPage /> }], ['/events']);

  await screen.findByText('No events found');
  await user.type(screen.getByPlaceholderText('Event name or keyword'), '  Summer Live  ');
  await user.type(screen.getByLabelText('Category'), 'music');
  await user.type(screen.getByLabelText('Venue'), 'City Center');
  await user.type(screen.getByLabelText('From'), '2026-07-20');
  await user.type(screen.getByLabelText('To'), '2026-08-20');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByText('Summer Live')).toBeInTheDocument();
  await waitFor(() => expect(mocks.searchEvents).toHaveBeenLastCalledWith({
    name: 'Summer Live', venue: 'City Center', category: 'music',
    dateFrom: '2026-07-20', dateTo: '2026-08-20',
  }));
});

it('clears event filters and returns to the upcoming-events query', async () => {
  const user = userEvent.setup();
  renderWithClient([{ path: '/events', element: <EventsPage /> }], ['/events?venue=City+Center&category=music']);

  await screen.findByText('No events found');
  await user.click(screen.getByRole('button', { name: 'Clear filters' }));
  await waitFor(() => expect(mocks.listUpcomingEvents).toHaveBeenCalled());
  expect(mocks.searchEvents).toHaveBeenCalledTimes(1);
});

it('shows a safe event-search error and retries successfully', async () => {
  const user = userEvent.setup();
  mocks.searchEvents.mockRejectedValueOnce(new Error('private service detail'));
  renderWithClient([{ path: '/events', element: <EventsPage /> }], ['/events?venue=City+Center']);

  expect(await screen.findByText('Couldn’t load events')).toBeInTheDocument();
  expect(screen.getByText('Something went wrong. Please try again.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  await screen.findByText('No events found');
  expect(mocks.searchEvents).toHaveBeenCalledTimes(2);
});

it('books the selected ticket quantity and shows a confirmation', async () => {
  const user = userEvent.setup();
  renderWithClient([{ path: '/events/:id', element: <EventDetailPage /> }], ['/events/event-1']);

  await screen.findByRole('heading', { name: 'Summer Live' });
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '2' } });
  await user.click(screen.getByRole('button', { name: 'Book tickets' }));
  await user.click(screen.getByRole('button', { name: 'Confirm booking' }));

  await screen.findByText('Booking confirmed! You can view it in My bookings.');
  expect(mocks.bookTickets).toHaveBeenCalledWith('event-1', { tickets: 2 });
});

it('keeps the booking dialog open and displays a safe message after booking fails', async () => {
  const user = userEvent.setup();
  mocks.bookTickets.mockRejectedValue(new Error('private service details'));
  renderWithClient([{ path: '/events/:id', element: <EventDetailPage /> }], ['/events/event-1']);

  await screen.findByRole('heading', { name: 'Summer Live' });
  await user.click(screen.getByRole('button', { name: 'Book tickets' }));
  await user.click(screen.getByRole('button', { name: 'Confirm booking' }));

  expect(await screen.findAllByText('Something went wrong. Please try again.')).toHaveLength(2);
  expect(screen.getByRole('heading', { name: 'Confirm booking' })).toBeInTheDocument();
  expect(screen.queryByText('private service details')).not.toBeInTheDocument();
});

it('shows sold-out status and prevents booking an unavailable event', async () => {
  mocks.getEvent.mockResolvedValue({ ...event, availableSeats: 0 });
  renderWithClient([{ path: '/events/:id', element: <EventDetailPage /> }], ['/events/event-1']);

  expect(await screen.findByText('This event is sold out.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Book tickets' })).not.toBeInTheDocument();
});

it('shows an event-not-found error with a return path', async () => {
  mocks.getEvent.mockRejectedValue(new Error('private service detail'));
  renderWithClient([{ path: '/events/:id', element: <EventDetailPage /> }], ['/events/missing']);

  expect(await screen.findByRole('heading', { name: 'Event unavailable' })).toBeInTheDocument();
  expect(screen.getByText('Something went wrong. Please try again.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Browse events' })).toHaveAttribute('href', '/events');
});

it('confirms booking cancellation and closes the confirmation dialog', async () => {
  const user = userEvent.setup();
  renderWithClient([{ path: '/bookings', element: <BookingsPage /> }], ['/bookings']);

  await screen.findByText('Summer Live');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  await user.click(screen.getByRole('button', { name: 'Yes, cancel' }));

  await waitFor(() => expect(mocks.cancelBooking).toHaveBeenCalledWith('booking-1'));
  await waitFor(() => expect(screen.queryByText('Cancel booking?')).not.toBeInTheDocument());
});

it('shows a safe cancellation error and lets the user keep the dialog open', async () => {
  const user = userEvent.setup();
  mocks.cancelBooking.mockRejectedValue(new Error('private service details'));
  renderWithClient([{ path: '/bookings', element: <BookingsPage /> }], ['/bookings']);

  await screen.findByText('Summer Live');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  await user.click(screen.getByRole('button', { name: 'Yes, cancel' }));

  expect(await screen.findAllByText('Something went wrong. Please try again.')).toHaveLength(2);
  expect(screen.getByText('Cancel booking?')).toBeInTheDocument();
  expect(screen.queryByText('private service details')).not.toBeInTheDocument();
});

it('shows an empty-bookings state with a link to browse events', async () => {
  mocks.getMyBookings.mockResolvedValue([]);
  renderWithClient([{ path: '/bookings', element: <BookingsPage /> }], ['/bookings']);

  expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Browse events' })).toHaveAttribute('href', '/events');
});

it('shows booking-list errors and refetches after retry', async () => {
  const user = userEvent.setup();
  mocks.getMyBookings.mockRejectedValueOnce(new Error('private service detail'));
  renderWithClient([{ path: '/bookings', element: <BookingsPage /> }], ['/bookings']);

  expect(await screen.findByText("Couldn't load bookings")).toBeInTheDocument();
  expect(screen.getByText('Something went wrong. Please try again.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('Summer Live')).toBeInTheDocument();
  expect(mocks.getMyBookings).toHaveBeenCalledTimes(2);
});

it('creates an admin event using the entered form values', async () => {
  const user = userEvent.setup();
  mocks.authState = { isAuthenticated: true, isLoading: false, user: { role: 'ADMIN' } };
  renderWithClient([{ path: '/admin', element: <AdminPage /> }], ['/admin']);

  await screen.findByText('Admin dashboard');
  await user.click(screen.getByRole('button', { name: 'Create event' }));
  await user.type(screen.getByLabelText('Event code'), 'EVT-NEW');
  await user.type(screen.getByLabelText('Event name'), 'Summer Live');
  await user.type(screen.getByLabelText('Venue'), 'City Center');
  await user.clear(screen.getByLabelText('Category'));
  await user.type(screen.getByLabelText('Category'), 'music');
  await user.type(screen.getByLabelText('Date & time'), '2030-07-20T18:00');
  await user.type(screen.getByLabelText('Ticket price (INR)'), '1250');
  await user.type(screen.getByLabelText('Available seats'), '40');
  await user.click(screen.getByRole('button', { name: 'Save event' }));

  await screen.findByText('Event created successfully.');
  expect(mocks.createEvent).toHaveBeenCalledWith(expect.objectContaining({
    eventCode: 'EVT-NEW', name: 'Summer Live', venue: 'City Center', category: 'music',
    eventDateTime: new Date('2030-07-20T18:00').toISOString(), ticketPrice: 1250, availableSeats: 40,
  }));
});

it('edits an event and adds seats from the admin table', async () => {
  const user = userEvent.setup();
  mocks.authState = { isAuthenticated: true, isLoading: false, user: { role: 'ADMIN' } };
  mocks.listUpcomingEvents.mockResolvedValue([event]);
  renderWithClient([{ path: '/admin', element: <AdminPage /> }], ['/admin']);

  await screen.findByText('Summer Live');
  await user.click(screen.getByRole('button', { name: 'Edit' }));
  await user.clear(screen.getByLabelText('Event name'));
  await user.type(screen.getByLabelText('Event name'), 'Summer Live Updated');
  await user.click(screen.getByRole('button', { name: 'Save event' }));
  await screen.findByText('Event updated successfully.');
  expect(mocks.updateEvent).toHaveBeenCalledWith('event-1', expect.objectContaining({ name: 'Summer Live Updated' }));

  await user.click(screen.getByRole('button', { name: 'Seats' }));
  const seatInput = screen.getByRole('spinbutton');
  await user.clear(seatInput);
  await user.type(seatInput, '4');
  await user.click(screen.getByRole('button', { name: 'Add seats' }));
  await screen.findByText('Seats added successfully.');
  expect(mocks.addSeats).toHaveBeenCalledWith('event-1', { seats: 4 });
});
