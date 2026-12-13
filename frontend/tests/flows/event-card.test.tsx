import { screen } from '@testing-library/react';
import type { EventItem } from '@/types/api';
import { EventCard } from '@/components/events/EventCard';
import { renderWithClient } from '../utils/renderWithClient';

const event: EventItem = {
  id: 'event-1', eventCode: 'EVT-1', name: 'Summer Live', venue: 'City Center', category: 'music',
  eventDateTime: '2030-07-20T18:00:00.000Z', ticketPrice: 1250, totalSeats: 100, availableSeats: 21,
  isDeleted: false, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
};

function renderCard(overrides: Partial<EventItem> = {}) {
  return renderWithClient([
    { path: '/', element: <EventCard event={{ ...event, ...overrides }} /> },
  ]);
}

it('shows normal availability and links to the event detail', () => {
  renderCard();
  expect(screen.getByText('21 seats available')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /view details/i })).toHaveAttribute('href', '/events/event-1');
  expect(screen.getByRole('img', { name: 'Summer Live event' })).toHaveAttribute('loading', 'lazy');
});

it('warns when only a few seats remain', () => {
  renderCard({ availableSeats: 7 });
  expect(screen.getByText('Only 7 left')).toBeInTheDocument();
});

it('marks sold-out events and uses the fallback artwork for unknown categories', () => {
  renderCard({ category: 'unlisted-category', availableSeats: 0 });
  expect(screen.getByText('Sold out')).toBeInTheDocument();
  expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('photo-1492684223066'));
});
