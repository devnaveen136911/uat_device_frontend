import { httpRequest } from './client.js';

export const listFiles = (query) => httpRequest('/files', { method: 'GET', query });
export const getFile = (fileNo) => httpRequest(`/files/${encodeURIComponent(fileNo)}`, { method: 'GET' });
export const getDashboardSummary = () => httpRequest('/dashboard', { method: 'GET' });
export const listNotifications = (query) => httpRequest('/notifications', { method: 'GET', query });
export const markAllNotificationsRead = () =>
  httpRequest('/notifications/read-all', { method: 'POST' });
export const markNotificationRead = (id) =>
  httpRequest(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' });
