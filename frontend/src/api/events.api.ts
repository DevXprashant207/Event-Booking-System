import { api } from '@/lib/api';
import type { ApiSuccessResponse, EventItem } from '@/types/api';

export async function listUpcomingEvents() {
  const res = await api.get<ApiSuccessResponse<{ events: EventItem[] }>>('/api/events');
  return res.data.data.events;
}
