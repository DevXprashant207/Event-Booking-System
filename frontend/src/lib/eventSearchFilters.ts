import type { SearchEventsParams } from '@/api/events.api';

/** Convert shareable event-search query parameters into the backend filter shape. */
export function eventSearchFiltersFromParams(params: URLSearchParams): SearchEventsParams {
  return {
    name: params.get('name') || undefined,
    venue: params.get('venue') || params.get('location') || undefined,
    category: params.get('category') || undefined,
    dateFrom: params.get('dateFrom') || params.get('date') || undefined,
    dateTo: params.get('dateTo') || undefined,
  };
}
