/** Frontend runtime env helpers (Vite env) with safe local defaults. */
const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const env = {
  apiBaseUrl: (raw && raw.trim()) || 'http://localhost:3000',
};
