import { mockDelay } from './delay.js';
import { checkTechnicalScenario, getScenarios } from './scenarios.js';
import { getStore, updateStore } from './store.js';

export const DEMO_OTP = '123456';

export async function getSession() {
  await mockDelay(120, 220);
  const store = getStore();
  return { ok: true, data: store.session };
}

export async function loginWithPassword({ identifier, password }) {
  await mockDelay(450, 750);
  if (!identifier || !password) {
    return { ok: false, code: 'CREDENTIALS_REQUIRED', message: 'Enter your mobile number or retailer code and password.' };
  }
  const store = getStore();
  const session = {
    authenticated: true,
    method: 'password',
    loginId: String(identifier).trim(),
    loggedInAt: new Date().toISOString(),
    retailerCode: store.retailer.code,
  };
  updateStore((s) => ({ ...s, session }));
  return { ok: true, data: { session, retailer: store.retailer } };
}

export async function loginWithMpin({ mpin }) {
  await mockDelay(400, 700);
  if (!/^\d{4}$/.test(String(mpin || ''))) {
    return { ok: false, code: 'MPIN_INVALID', message: 'Enter a 4-digit MPIN. Demo MPIN is 1234.' };
  }
  if (String(mpin) !== '1234') {
    return { ok: false, code: 'MPIN_INVALID', message: 'Incorrect MPIN. Try 1234 in demo mode.' };
  }
  const store = getStore();
  const session = {
    authenticated: true,
    method: 'mpin',
    loginId: store.retailer.code,
    loggedInAt: new Date().toISOString(),
    retailerCode: store.retailer.code,
  };
  updateStore((s) => ({ ...s, session }));
  return { ok: true, data: { session, retailer: store.retailer } };
}

export async function sendOtp({ mobile, purpose = 'CUSTOMER_CONSENT' }) {
  await mockDelay(400, 700);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (!/^\d{10}$/.test(String(mobile || '').replace(/\D/g, ''))) {
    return { ok: false, code: 'MOBILE_INVALID', message: 'Enter a valid 10-digit mobile number.' };
  }
  return {
    ok: true,
    data: {
      sent: true,
      otpRef: `otp_demo_${purpose.toLowerCase()}_${Date.now()}`,
      expiresInSec: 180,
      channel: 'SMS',
      demoOtp: DEMO_OTP,
    },
  };
}

export async function verifyOtp({ otp }) {
  await mockDelay(400, 700);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().otpWrong || String(otp || '') !== DEMO_OTP) {
    return { ok: false, code: 'OTP_INVALID', message: 'Incorrect OTP. Demo OTP is 123456.' };
  }
  return {
    ok: true,
    data: {
      verified: true,
      verificationToken: `vt_demo_${Date.now()}`,
    },
  };
}

export async function logout() {
  await mockDelay(150, 250);
  updateStore((s) => ({ ...s, session: null }));
  return { ok: true, data: { loggedOut: true } };
}

export async function resetPassword({ mobile, password }) {
  await mockDelay(500, 800);
  if (String(password || '').length < 8) {
    return { ok: false, code: 'PASSWORD_WEAK', message: 'Password must be at least 8 characters.' };
  }
  return { ok: true, data: { reset: true, mobileMasked: `XXXXXX${String(mobile).slice(-4)}` } };
}
