import { clearAccessToken, httpRequest, setAccessToken, setOnboardingToken } from './client.js';

export const getSession = () => httpRequest('/auth/session', { method: 'GET' });

export async function loginWithPassword({ identifier, password }) {
  const res = await httpRequest('/auth/login', {
    method: 'POST',
    auth: false,
    body: { identifier, password },
  });
  if (res.ok && res.data?.accessToken) setAccessToken(res.data.accessToken);
  return res;
}

export async function loginWithMpin({ mpin, deviceId = 'pwa-web' }) {
  const res = await httpRequest('/auth/login/mpin', {
    method: 'POST',
    auth: false,
    body: { mpin, deviceId },
  });
  if (res.ok && res.data?.accessToken) setAccessToken(res.data.accessToken);
  return res;
}

export const sendOtp = ({ mobile, purpose = 'CUSTOMER_CONSENT' }) =>
  httpRequest('/auth/otp/send', {
    method: 'POST',
    auth: false,
    idempotent: true,
    body: { mobile, purpose },
  });

export async function verifyOtp({ otpRef, otp, purpose }) {
  const res = await httpRequest('/auth/otp/verify', {
    method: 'POST',
    auth: false,
    body: { otpRef, otp },
  });
  if (res.ok && purpose === 'REGISTER' && res.data?.verificationToken) {
    setOnboardingToken(res.data.verificationToken);
  }
  return res;
}

export const resetPassword = ({ verificationToken, password }) =>
  httpRequest('/auth/password/reset', {
    method: 'POST',
    auth: false,
    body: { verificationToken, password },
  });

export async function logout() {
  const res = await httpRequest('/auth/logout', { method: 'POST' });
  clearAccessToken();
  return res;
}
