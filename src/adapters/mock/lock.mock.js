import { mockDelay } from './delay.js';
import { checkTechnicalScenario, getScenarios } from './scenarios.js';

export async function registerLock({ fileNo, imei1 }) {
  await mockDelay(450, 750);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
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
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().lockPending) {
    return { ok: false, code: 'LOCK_PENDING', message: 'Device lock enrolment is still pending. Connect phone to Wi-Fi and retry.' };
  }
  return {
    ok: true,
    data: {
      stage: 'ENROLLED',
      enrolledAt: new Date().toISOString(),
      policy: 'Arman EMI Lock v2 (demo)',
    },
  };
}
