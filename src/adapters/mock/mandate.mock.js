import { mockDelay } from './delay.js';
import { getScenarios } from './scenarios.js';

export async function initiateMandate({ method }) {
  await mockDelay(500, 900);
  if (getScenarios().mandateFailed) {
    return { ok: false, code: 'MANDATE_FAILED', message: 'Bank mandate could not be completed. Try another method.' };
  }
  return { ok: true, data: { method: method || 'UPI_AUTOPAY', status: method === 'ENACH' ? 'PENDING' : 'ACTIVE' } };
}
