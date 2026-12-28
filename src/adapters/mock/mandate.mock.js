import { mockDelay } from './delay.js';
import { checkTechnicalScenario, getScenarios } from './scenarios.js';

export async function initiateMandate({ method }) {
  await mockDelay(600, 950);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().mandateFailed) {
    return { ok: false, code: 'MANDATE_FAILED', message: 'Bank mandate could not be completed. Try another method or retry.' };
  }
  const umrn = `UMRN-DEMO-${Math.floor(100000 + Math.random() * 899999)}`;
  return {
    ok: true,
    data: {
      mandateId: `MND-${Date.now().toString().slice(-6)}`,
      method: method || 'UPI_AUTOPAY',
      status: method === 'ENACH' ? 'PENDING' : 'ACTIVE',
      umrn,
      registeredAt: new Date().toISOString(),
    },
  };
}

export async function checkMandateStatus({ method }) {
  await mockDelay(600, 900);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().mandateFailed) {
    return { ok: false, code: 'MANDATE_FAILED', message: 'Bank rejected the eNACH mandate. Please try UPI AutoPay or retry.' };
  }
  return {
    ok: true,
    data: {
      method: method || 'ENACH',
      status: 'ACTIVE',
      umrn: `UMRN-DEMO-${Math.floor(100000 + Math.random() * 899999)}`,
      registeredAt: new Date().toISOString(),
    },
  };
}
