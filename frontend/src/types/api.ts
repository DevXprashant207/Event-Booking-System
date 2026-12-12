/** Shared frontend API/domain types mirroring backend response shapes used by the UI. */
export type Role = 'USER' | 'ADMIN';

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiError;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDateTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  event?: Pick<EventItem, 'id' | 'eventCode' | 'name' | 'venue' | 'category' | 'eventDateTime'>;
}
