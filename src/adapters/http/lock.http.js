import { httpRequest } from './client.js';

export const registerLock = ({ fileNo }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/lock`, {
    method: 'POST',
    idempotent: true,
  });

export const checkLockStatus = ({ fileNo } = {}) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/lock`, {
    method: 'GET',
  });
