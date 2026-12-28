import { httpRequest } from './client.js';

export const pullCreditScore = ({ fileNo, monthlyIncome, existingEmi, consentOtpToken } = {}) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/credit-check`, {
    method: 'POST',
    idempotent: true,
    body: { monthlyIncome, existingEmi, consentOtpToken },
  });
