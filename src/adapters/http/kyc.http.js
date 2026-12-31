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

export async function verifyPan({ pan, name, dob }) {
  const res = await httpRequest('/onboarding/pan/verify', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { pan, ...(name ? { name } : {}), ...(dob ? { dob } : {}) },
  });
  // The server calls it panName; the screens use name, as in the mock adapter
  return res.ok ? { ...res, data: { ...res.data, name: res.data?.panName || null } } : res;
}

/** Shop name and address from the Udyam record (by PAN, or by number) or the Shop Act record. */
export const verifyBusiness = ({ docType, number, state }) =>
  httpRequest('/onboarding/business/verify', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { docType, ...(number ? { number } : {}), ...(state ? { state } : {}) },
  });

/** { ownerKyc: 'DIGILOCKER' | 'AADHAAR_OTP', udyamByPan } */
export const getKycOptions = () => httpRequest('/onboarding/kyc-options', { method: 'GET', onboarding: true });

export const resetOwner = () => httpRequest('/onboarding/owner/reset', { method: 'POST', onboarding: true, body: {} });

export const startDigilocker = () =>
  httpRequest('/onboarding/owner/digilocker', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { redirectUrl: `${window.location.origin}/kyc-return` },
  });

export const checkDigilocker = ({ kycSessionId }) =>
  httpRequest(`/onboarding/owner/digilocker/${encodeURIComponent(kycSessionId)}`, { method: 'GET', onboarding: true });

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
