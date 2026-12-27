import { mockDelay } from './delay.js';
import { getScenarios } from './scenarios.js';

export async function pullCreditScore() {
  await mockDelay(1800, 2600);
  const s = getScenarios();
  if (s.noCreditHistory) {
    return { ok: true, data: { bureau: 'CRIF', score: null, approvedLimit: 15000, decision: 'NO_HISTORY' } };
  }
  if (s.creditRejected) {
    return { ok: true, data: { bureau: 'CRIF', score: 612, approvedLimit: 0, decision: 'REJECTED' } };
  }
  const bureau = s.crifTimeoutToCibil ? 'CIBIL' : 'CRIF';
  const score = 742;
  const approvedLimit = score >= 750 ? 45000 : score >= 700 ? 35000 : score >= 650 ? 25000 : 0;
  return { ok: true, data: { bureau, fallbackUsed: s.crifTimeoutToCibil, score, approvedLimit, decision: 'APPROVED' } };
}
