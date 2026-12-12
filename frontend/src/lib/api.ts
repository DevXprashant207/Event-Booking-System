import axios, { AxiosError } from 'axios';
import { env } from './env';
import type { ApiErrorResponse } from '@/types/api';

export const AUTH_EVENT_KEY = 'etbs_auth_event';

// Shared API client. `withCredentials` is required so the browser sends/receives the HttpOnly auth cookie.
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    // Central 401 handling: clear client auth state and redirect to login (except auth bootstrap calls).
    if (error.response?.status === 401) {
      const url = String(error.config?.url || '');
      const isAuthCall =
        url.includes('/api/auth/login') ||
        url.includes('/api/auth/register') ||
        url.includes('/api/auth/me') ||
        url.includes('/api/auth/logout');
      // Notify AuthProvider so it can reset user state in this tab immediately.
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
        if (!isAuthCall && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  },
);

export interface ApiErrorPayload {
  message: string;
  code?: string;
  status?: number;
}

// User-facing messages mapped from stable backend error codes.
// This prevents leaking raw backend/internal messages directly into the UI.
const CODE_MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: 'Please check the details you entered and try again.',
  AUTH_INVALID_CREDENTIALS: 'Incorrect email or password.',
  AUTH_EMAIL_ALREADY_EXISTS: 'An account with this email already exists. Try signing in instead.',
  AUTH_UNAUTHORIZED: 'Please sign in to continue.',
  AUTH_FORBIDDEN: 'You do not have permission to do this.',
  AUTH_TOKEN_INVALID: 'Your session is invalid. Please sign in again.',
  AUTH_TOKEN_EXPIRED: 'Your session has expired. Please sign in again.',
  USER_NOT_FOUND: 'We could not find your account. Please sign in again.',
  NOT_FOUND: 'The requested item could not be found.',
  EVENT_NOT_FOUND: 'This event could not be found.',
  EVENT_SLOT_UNAVAILABLE: 'This event code is already in use. Please try a different code.',
  EVENT_PAST_MUTATION_FORBIDDEN: 'Past events cannot be changed.',
  EVENT_SEATS_BELOW_BOOKED: 'Total seats cannot be less than seats already booked.',
  EVENT_HAS_ACTIVE_BOOKINGS: 'This event has active bookings and cannot be deleted right now.',
  BOOKING_NOT_FOUND: 'This booking could not be found.',
  BOOKING_ALREADY_CANCELLED: 'This booking has already been cancelled.',
  BOOKING_NOT_ALLOWED: 'You are not allowed to access this booking.',
  BOOKING_CANCEL_NOT_ALLOWED: 'This booking can no longer be cancelled.',
  BOOKING_INVALID_QUANTITY: 'Please enter a valid ticket quantity.',
  EVENT_SOLD_OUT: 'Sorry, this event is sold out.',
  EVENT_NOT_ENOUGH_SEATS: 'Not enough seats are available for your request.',
  OAUTH_NOT_CONFIGURED: 'Google sign-in is not available right now.',
  OAUTH_INVALID_REQUEST: 'Google sign-in could not be completed. Please try again.',
  OAUTH_INVALID_STATE: 'Google sign-in session expired. Please try again.',
  OAUTH_AUTH_FAILED: 'Google sign-in failed. Please try again.',
  OAUTH_EMAIL_NOT_VERIFIED: 'Your Google email must be verified before signing in.',
  OAUTH_ACCOUNT_CONFLICT: 'This Google account conflicts with an existing account. Please sign in with your email and password.',
  INTERNAL_ERROR: 'Something went wrong on our side. Please try again.',
};

// Fallback messages when backend doesn't provide a mapped code.
function messageFromStatus(status?: number): string | null {
  if (!status) return null;
  if (status === 400) return 'Please check your input and try again.';
  if (status === 401) return 'Please sign in to continue.';
  if (status === 403) return 'You do not have permission to do this.';
  if (status === 404) return 'The requested item could not be found.';
  if (status === 409) return 'This action could not be completed because of a conflict. Please refresh and try again.';
  if (status >= 500) return 'Something went wrong on our side. Please try again.';
  return null;
}

/** Convert unknown API/network errors into a safe, UI-friendly message payload. */
export function getApiError(error: unknown): ApiErrorPayload {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const data = error.response?.data as ApiErrorResponse | undefined;
    const code = data?.error?.code;

    if (code && CODE_MESSAGES[code]) {
      // For validation errors, prefer field-specific detail if present in a safe format.
      if (code === 'VALIDATION_ERROR') {
        const details = data?.error?.details;
        if (Array.isArray(details) && details.length > 0) {
          const first = details[0] as { message?: string };
          if (first?.message && typeof first.message === 'string') {
            return { message: first.message, code, status };
          }
        }
      }
      return { message: CODE_MESSAGES[code], code, status };
    }

    const byStatus = messageFromStatus(status);
    if (byStatus) return { message: byStatus, code, status };

    if (!error.response) {
      return { message: 'Unable to connect to the server. Please check your connection and try again.', code, status };
    }

    return { message: 'Something went wrong. Please try again.', code, status };
  }
  if (error instanceof Error) return { message: 'Something went wrong. Please try again.' };
  return { message: 'Something went wrong. Please try again.' };
}

export function getApiErrorMessage(error: unknown): string {
  return getApiError(error).message;
}
