import { mockDelay } from './delay.js';
import { getScenarios } from './scenarios.js';

export async function registerLock({ fileNo, imei1 }) {
  await mockDelay(450, 750);
  return {
    ok: true,
    data: {
      deviceId: `RPDLC-${fileNo || 'DEMO'}`,
      imei1,
      stage: 'REGISTERED',
    },
  };
}

export async function checkLockStatus() {
  await mockDelay(450, 800);
  if (getScenarios().lockPending) {
    return { ok: false, code: 'LOCK_PENDING', message: 'Device lock enrolment is still pending. Connect phone to Wi-Fi and retry.' };
  }
  return {
    ok: true,
    data: {
      stage: 'ENROLLED',
      enrolledAt: new Date().toISOString(),
      policy: 'Namra EMI Lock v2 (demo)',
    },
  };
}
