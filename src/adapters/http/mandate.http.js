import { httpRequest } from './client.js';

export const initiateMandate = ({ fileNo, method }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/mandate`, {
    method: 'POST',
    idempotent: true,
    body: { method },
  });

export const checkMandateStatus = ({ fileNo, mandateId }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/mandate/${encodeURIComponent(mandateId)}`, {
    method: 'GET',
  });
