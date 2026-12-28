import { httpRequest } from './client.js';

export const getDocuments = (fileNo) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/documents`, { method: 'GET' });

export const startEsign = ({ fileNo }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/esign`, {
    method: 'POST',
    idempotent: true,
  });

export const verifyEsignOtp = ({ fileNo, esignSessionId, sessionId, otp }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/esign/verify`, {
    method: 'POST',
    idempotent: true,
    body: { esignSessionId: esignSessionId ?? sessionId, otp },
  });

export const esignStatus = ({ fileNo, esignSessionId }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/esign/${encodeURIComponent(esignSessionId)}`, {
    method: 'GET',
  });
