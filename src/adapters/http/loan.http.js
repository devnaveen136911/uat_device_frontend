import { buildPhotoFormData, httpRequest } from './client.js';

// Whitelist of retailer-editable fields per API_CONTRACT §6.
const LOAN_PATCH_WHITELIST = new Set([
  'customerName',
  'existingEmi',
  'monthlyIncome',
  'occupation',
  'employment',
  'residence',
  'productId',
  'schemeId',
  'downPayment',
  'moreDetails',
  'altMobile',
  'refName',
  'refMobile',
  'landmark',
  'imeiReviewMode',
]);

function pickLoanWhitelist(patch = {}) {
  const out = {};
  for (const key of Object.keys(patch)) {
    if (LOAN_PATCH_WHITELIST.has(key)) out[key] = patch[key];
  }
  return out;
}

export const createLoanFile = ({ verificationToken, customerName, productId } = {}) =>
  httpRequest('/loans', {
    method: 'POST',
    idempotent: true,
    body: {
      verificationToken,
      customerName,
      ...(productId ? { productId } : {}),
    },
  });

export const getLoanFile = (fileNo) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}`, { method: 'GET' });

export const saveLoanStep = (fileNo, patch) => {
  const body = pickLoanWhitelist(patch);
  if (Object.keys(body).length === 0) {
    // Nothing retailer-owned to PATCH; reload the authoritative server state
    return getLoanFile(fileNo);
  }
  return httpRequest(`/loans/${encodeURIComponent(fileNo)}`, {
    method: 'PATCH',
    body,
  });
};

export const verifyCustomerPan = ({ fileNo, pan, name, dob }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/kyc/pan`, {
    method: 'POST',
    idempotent: true,
    body: { pan, ...(name ? { name } : {}), ...(dob ? { dob } : {}) },
  });

export const sendCustomerAadhaarOtp = ({ fileNo, aadhaar }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/kyc/aadhaar/otp`, {
    method: 'POST',
    idempotent: true,
    body: { aadhaar },
  });

export const getHealth = () =>
  httpRequest('/health', { method: 'GET', auth: false });

export const startCustomerDigilocker = ({ fileNo }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/kyc/digilocker`, {
    method: 'POST',
    idempotent: true,
    body: { redirectUrl: `${window.location.origin}/kyc-return` },
  });

export const checkCustomerDigilocker = ({ fileNo, kycSessionId }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/kyc/digilocker/${encodeURIComponent(kycSessionId)}`, {
    method: 'GET',
  });

export const verifyCustomerAadhaarOtp = ({ fileNo, kycSessionId, sessionId, otp }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/kyc/aadhaar/verify`, {
    method: 'POST',
    body: { kycSessionId: kycSessionId ?? sessionId, otp },
  });

export const verifyImei = ({ fileNo, imei1, imei2, scanned = true }) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/imei`, {
    method: 'POST',
    idempotent: true,
    body: { imei1, ...(imei2 ? { imei2 } : {}), scanned: Boolean(scanned) },
  });

export async function uploadPhoto(fileNo, kind, photo) {
  const formData = await buildPhotoFormData(photo, { kind });
  if (kind === 'selfie') {
    return httpRequest(`/loans/${encodeURIComponent(fileNo)}/selfie`, {
      method: 'POST',
      idempotent: true,
      formData,
    });
  }
  return httpRequest(`/loans/${encodeURIComponent(fileNo)}/photos`, {
    method: 'POST',
    idempotent: true,
    formData,
  });
}

export const submitFile = (fileNo, { chargesConfirmed = true } = {}) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/submit`, {
    method: 'POST',
    idempotent: true,
    body: { chargesConfirmed: Boolean(chargesConfirmed) },
  });

export const getTvrStatus = (fileNo) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/tvr`, { method: 'GET' });

export const cancelLoanFile = (fileNo, reason) =>
  httpRequest(`/loans/${encodeURIComponent(fileNo)}/cancel`, {
    method: 'POST',
    idempotent: true,
    body: { reason },
  });

export const completePayout = async () => ({
  ok: false,
  code: 'STEP_NOT_ALLOWED',
  message: 'Payout is processed by Namra HO. Refresh the file status to see the UTR.',
});
