import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from './env';
import type { ApiErrorResponse } from '@/types/api';

const TOKEN_KEY = 'etbs_token';

export const tokenStore = {
  get(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  },
  set(token: string) {
    sessionStorage.setItem(TOKEN_KEY, token);
  },
  clear() {
    sessionStorage.removeItem(TOKEN_KEY);
  },
};

export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.get();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      tokenStore.clear();
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export interface ApiErrorPayload {
  message: string;
  code?: string;
  field?: string;
}

export function getApiError(error: unknown): ApiErrorPayload {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data && typeof data === 'object' && 'error' in data && data.error?.message) {
      return {
        message: data.error.message,
        code: data.error.code,
        field: (data.error as unknown as Record<string, unknown>).details
          ? String((data.error as unknown as Record<string, unknown>).details)
          : undefined,
      };
    }
    return { message: error.message || 'Something went wrong', code: String(error.response?.status) };
  }
  if (error instanceof Error) return { message: error.message };
  return { message: 'Something went wrong. Please try again.' };
}