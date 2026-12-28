export const API_MODE = (import.meta.env.VITE_API_MODE || 'mock').toLowerCase();
export const isMockMode = API_MODE === 'mock';
export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');
export const MOCK_SERVICES = new Set(
  String(import.meta.env.VITE_MOCK_SERVICES || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
);

/** Returns true when a specific domain service should use its mock adapter. */
export function isServiceMock(serviceName) {
  if (isMockMode) return true;
  return MOCK_SERVICES.has(String(serviceName || '').toLowerCase());
}

export const APP_VERSION = 'v1.0.0';
