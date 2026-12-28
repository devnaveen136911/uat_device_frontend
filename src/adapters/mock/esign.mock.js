import { mockDelay } from './delay.js';
import { checkTechnicalScenario, getScenarios } from './scenarios.js';

export async function startEsign({ fileNo }) {
  await mockDelay(400, 700);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  const id = `ESIGN-${fileNo || 'DEMO'}`;
  return { ok: true, data: { sessionId: id, esignSessionId: id, status: 'OTP_SENT' } };
}

export async function verifyEsignOtp({ otp }) {
  await mockDelay(550, 900);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().otpWrong || String(otp) !== '123456') {
    return { ok: false, code: 'OTP_INVALID', message: 'Incorrect e-Sign OTP. Demo OTP is 123456.' };
  }
  return {
    ok: true,
    data: {
      signed: true,
      signedAt: new Date().toISOString(),
      refId: `DIGIO-DEMO-${Math.floor(100000 + Math.random() * 899999)}`,
    },
  };
}

export async function esignStatus({ esignSessionId } = {}) {
  await mockDelay(200, 350);
  return { ok: true, data: { esignSessionId, status: 'SIGNED' } };
}

export async function getDocuments() {
  await mockDelay(150, 250);
  return { ok: true, data: [] };
}
