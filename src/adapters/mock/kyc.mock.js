import { mockDelay } from './delay.js';
import { getScenarios } from './scenarios.js';

export async function verifyGstin({ gstin }) {
  await mockDelay(500, 900);
  const clean = String(gstin || '').trim().toUpperCase();
  if (clean.length !== 15) {
    return { ok: false, code: 'GSTIN_INVALID', message: 'Enter a valid 15-character GSTIN.' };
  }
  return { ok: true, data: { gstin: clean, pan: clean.slice(2, 12), legalName: 'Shree Sai Mobile Point (Demo)' } };
}

export async function verifyPan({ pan }) {
  await mockDelay(500, 900);
  const clean = String(pan || '').trim().toUpperCase();
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(clean)) {
    return { ok: false, code: 'PAN_INVALID', message: 'Enter PAN in format AAAAA9999A.' };
  }
  if (getScenarios().kycNameMismatch) {
    return { ok: false, code: 'KYC_NAME_MISMATCH', message: 'Name on PAN does not match Aadhaar. Check and retry.' };
  }
  return { ok: true, data: { pan: clean, name: 'Ramesh Sharma (Demo)', verified: true } };
}

export async function verifyAadhaarOtp({ otp }) {
  await mockDelay(450, 800);
  if (String(otp) !== '123456') {
    return { ok: false, code: 'OTP_INVALID', message: 'Incorrect Aadhaar OTP. Demo OTP is 123456.' };
  }
  return { ok: true, data: { aadhaarLast4: '7890', verified: true } };
}
