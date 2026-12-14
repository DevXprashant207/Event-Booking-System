import { eventSearchFiltersFromParams } from '@/lib/eventSearchFilters';

describe('eventSearchFiltersFromParams', () => {
  it('keeps event name, venue, category, and date filters independent', () => {
    expect(eventSearchFiltersFromParams(new URLSearchParams(
      'name=Jazz+Night&venue=City+Center&category=music&dateFrom=2026-07-20&dateTo=2026-07-31',
    ))).toEqual({
      name: 'Jazz Night',
      venue: 'City Center',
      category: 'music',
      dateFrom: '2026-07-20',
      dateTo: '2026-07-31',
    });
  });

  it('continues to accept legacy location and date query parameters', () => {
    expect(eventSearchFiltersFromParams(new URLSearchParams('location=City+Center&date=2026-07-20'))).toEqual({
      name: undefined,
      venue: 'City Center',
      category: undefined,
      dateFrom: '2026-07-20',
      dateTo: undefined,
    });
  });

  it('returns undefined filters for an unfiltered listing', () => {
    expect(eventSearchFiltersFromParams(new URLSearchParams())).toEqual({
      name: undefined,
      venue: undefined,
      category: undefined,
      dateFrom: undefined,
      dateTo: undefined,
    });
  });
});
