/** Booking API client wrappers for booking creation, listing, and cancellation. */
import { api } from '@/lib/api';
import type { Booking } from '@/types/api';

export async function getMyBookings(): Promise<Booking[]> {
  const res = await api.get<{ success: true; data: { bookings: Booking[] } }>('/api/bookings/me');
  return res.data.data.bookings;
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  const res = await api.post<{ success: true; data: { booking: Booking } }>(
    `/api/bookings/${bookingId}/cancel`,
  );
  return res.data.data.booking;
}