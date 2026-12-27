import { mockDelay } from './delay.js';
import { getScenarios } from './scenarios.js';

export async function checkLockStatus() {
  await mockDelay(450, 800);
  if (getScenarios().lockPending) {
    return { ok: false, code: 'LOCK_PENDING', message: 'Device lock enrolment is still pending. Connect phone to Wi-Fi.' };
  }
  return { ok: true, data: { stage: 'ENROLLED', enrolledAt: new Date().toISOString() } };
}
