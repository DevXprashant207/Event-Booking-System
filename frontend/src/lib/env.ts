/** Production uses the current CloudFront origin for every API request. */
const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const env = {
  apiBaseUrl: raw?.trim().replace(/\/$/, '') || '',
};
