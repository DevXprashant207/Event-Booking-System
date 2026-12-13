import { AxiosError, type AxiosResponse } from 'axios';
import { getApiError } from '@/lib/api';

function apiError(status: number, code?: string, details?: unknown) {
  const error = new AxiosError('private upstream response');
  error.response = {
    status,
    statusText: 'Request failed',
    headers: {},
    config: {} as AxiosResponse['config'],
    data: code ? { success: false, error: { code, message: 'private upstream response', details } } : {},
  } as AxiosResponse;
  return error;
}

const safeMessages: Array<[string, string]> = [
  ['VALIDATION_ERROR', 'Please check the details you entered and try again.'],
  ['AUTH_INVALID_CREDENTIALS', 'Incorrect email or password.'],
  ['AUTH_EMAIL_ALREADY_EXISTS', 'An account with this email already exists. Try signing in instead.'],
  ['AUTH_UNAUTHORIZED', 'Please sign in to continue.'],
  ['AUTH_FORBIDDEN', 'You do not have permission to do this.'],
  ['AUTH_TOKEN_INVALID', 'Your session is invalid. Please sign in again.'],
  ['AUTH_TOKEN_EXPIRED', 'Your session has expired. Please sign in again.'],
  ['USER_NOT_FOUND', 'We could not find your account. Please sign in again.'],
  ['NOT_FOUND', 'The requested item could not be found.'],
  ['EVENT_NOT_FOUND', 'This event could not be found.'],
  ['EVENT_SLOT_UNAVAILABLE', 'This event code is already in use. Please try a different code.'],
  ['EVENT_PAST_MUTATION_FORBIDDEN', 'Past events cannot be changed.'],
  ['EVENT_SEATS_BELOW_BOOKED', 'Total seats cannot be less than seats already booked.'],
  ['EVENT_HAS_ACTIVE_BOOKINGS', 'This event has active bookings and cannot be deleted right now.'],
  ['BOOKING_NOT_FOUND', 'This booking could not be found.'],
  ['BOOKING_ALREADY_CANCELLED', 'This booking has already been cancelled.'],
  ['BOOKING_NOT_ALLOWED', 'You are not allowed to access this booking.'],
  ['BOOKING_CANCEL_NOT_ALLOWED', 'This booking can no longer be cancelled.'],
  ['BOOKING_INVALID_QUANTITY', 'Please enter a valid ticket quantity.'],
  ['EVENT_SOLD_OUT', 'Sorry, this event is sold out.'],
  ['EVENT_NOT_ENOUGH_SEATS', 'Not enough seats are available for your request.'],
  ['OAUTH_NOT_CONFIGURED', 'Google sign-in is not available right now.'],
  ['OAUTH_INVALID_REQUEST', 'Google sign-in could not be completed. Please try again.'],
  ['OAUTH_INVALID_STATE', 'Google sign-in session expired. Please try again.'],
  ['OAUTH_AUTH_FAILED', 'Google sign-in failed. Please try again.'],
  ['OAUTH_EMAIL_NOT_VERIFIED', 'Your Google email must be verified before signing in.'],
  ['OAUTH_ACCOUNT_CONFLICT', 'This Google account conflicts with an existing account. Please sign in with your email and password.'],
  ['INTERNAL_ERROR', 'Something went wrong on our side. Please try again.'],
];

it.each(safeMessages)('maps %s to a safe message', (code, message) => {
  const result = getApiError(apiError(400, code));
  expect(result.message).toBe(message);
  expect(result.code).toBe(code);
  expect(result.message).not.toContain('private upstream response');
});

it('uses a safe field detail for validation errors when provided', () => {
  expect(getApiError(apiError(400, 'VALIDATION_ERROR', [{ message: 'Email format is invalid.' }])).message)
    .toBe('Email format is invalid.');
});

it('falls back when validation detail is missing or malformed', () => {
  expect(getApiError(apiError(400, 'VALIDATION_ERROR', [])).message)
    .toBe('Please check the details you entered and try again.');
  expect(getApiError(apiError(400, 'VALIDATION_ERROR', [{ message: 42 }])).message)
    .toBe('Please check the details you entered and try again.');
});

it.each([
  [400, 'Please check your input and try again.'],
  [401, 'Please sign in to continue.'],
  [403, 'You do not have permission to do this.'],
  [404, 'The requested item could not be found.'],
  [409, 'This action could not be completed because of a conflict. Please refresh and try again.'],
  [500, 'Something went wrong on our side. Please try again.'],
])('maps HTTP %s to its user-facing fallback', (status, message) => {
  expect(getApiError(apiError(status)).message).toBe(message);
});

it('hides unknown upstream and network error details', () => {
  const networkError = new AxiosError('private upstream response');
  expect(getApiError(apiError(418)).message).toBe('Something went wrong. Please try again.');
  expect(getApiError(networkError).message).toBe('Unable to connect to the server. Please check your connection and try again.');
  expect(getApiError(new Error('private upstream response')).message).toBe('Something went wrong. Please try again.');
  expect(getApiError('unexpected value').message).toBe('Something went wrong. Please try again.');
});
