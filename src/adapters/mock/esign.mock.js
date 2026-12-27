import { mockDelay } from './delay.js';

export async function startEsign({ fileNo }) {
  await mockDelay(400, 700);
  return { ok: true, data: { sessionId: `ESIGN-${fileNo || 'DEMO'}`, status: 'OTP_SENT' } };
}

export async function verifyEsignOtp({ otp }) {
  await mockDelay(500, 900);
  if (String(otp) !== '123456') {
    return { ok: false, code: 'OTP_INVALID', message: 'Incorrect e-Sign OTP. Demo OTP is 123456.' };
  }
  return { ok: true, data: { signed: true, signedAt: new Date().toISOString() } };
}
