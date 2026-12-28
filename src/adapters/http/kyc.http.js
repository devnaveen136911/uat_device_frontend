import { buildPhotoFormData, httpRequest } from './client.js';

export const sendEmailCode = ({ email }) =>
  httpRequest('/onboarding/email/send', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { email },
  });

export const verifyEmailCode = ({ otp, code }) =>
  httpRequest('/onboarding/email/verify', {
    method: 'POST',
    onboarding: true,
    body: { code: code ?? otp },
  });

export const verifyGstin = ({ gstin }) =>
  httpRequest('/onboarding/gst/verify', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { gstin },
  });

export const verifyPan = ({ pan }) =>
  httpRequest('/onboarding/pan/verify', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { pan },
  });

export const sendAadhaarOtp = ({ aadhaar }) =>
  httpRequest('/onboarding/owner/aadhaar/otp', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { aadhaar },
  });

export const verifyAadhaarOtp = ({ kycSessionId, sessionId, otp }) =>
  httpRequest('/onboarding/owner/aadhaar/verify', {
    method: 'POST',
    onboarding: true,
    body: { kycSessionId: kycSessionId ?? sessionId, otp },
  });

export async function matchSelfie(photo) {
  const formData = await buildPhotoFormData(photo);
  return httpRequest('/onboarding/owner/selfie', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    formData,
  });
}

export const lookupIfsc = ({ ifsc }) =>
  httpRequest(`/ifsc/${encodeURIComponent(String(ifsc || '').toUpperCase())}`, {
    method: 'GET',
    onboarding: true,
  });

export const verifyBankAccount = ({ accountNo, ifsc, holder }) =>
  httpRequest('/onboarding/bank/verify', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { accountNo, ifsc, holder },
  });

export const reverseGeocode = ({ lat, lng }) =>
  httpRequest('/geo/reverse', {
    method: 'GET',
    onboarding: true,
    query: { lat, lng },
  });

export async function uploadPhoto(kind, photo) {
  const formData = await buildPhotoFormData(photo, { kind });
  return httpRequest('/onboarding/photos', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    formData,
  });
}
