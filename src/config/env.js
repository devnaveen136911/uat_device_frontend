export const API_MODE = (import.meta.env.VITE_API_MODE || 'mock').toLowerCase();
export const isMockMode = API_MODE === 'mock';
export const APP_VERSION = 'v1.0.0';
