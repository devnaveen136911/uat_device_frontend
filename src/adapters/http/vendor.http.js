import { clearOnboardingToken, httpRequest, setAccessToken } from './client.js';

const DRAFT_WHITELIST = new Set([
  'step',
  'consent',
  'hasGst',
  'bank',
  'shop',
  'noGst',
  'agreementRead',
]);

function pickDraftWhitelist(patch = {}) {
  const out = {};
  for (const key of Object.keys(patch)) {
    if (!DRAFT_WHITELIST.has(key)) continue;
    if (key === 'noGst' && patch.noGst) {
      out.noGst = {
        ...(patch.noGst.shopName !== undefined ? { shopName: patch.noGst.shopName } : {}),
        ...(patch.noGst.address !== undefined ? { address: patch.noGst.address } : {}),
        ...(Array.isArray(patch.noGst.proofs)
          ? { proofs: patch.noGst.proofs.map((p) => ({ type: p.type, ...(p.photoId ? { photoId: p.photoId } : {}) })) }
          : {}),
      };
    } else if (key === 'bank' && patch.bank) {
      if (patch.bank.holder !== undefined) out.bank = { holder: patch.bank.holder };
    } else if (key === 'shop' && patch.shop) {
      out.shop = {
        ...(patch.shop.address !== undefined ? { address: patch.shop.address } : {}),
        ...(patch.shop.brands !== undefined ? { brands: patch.shop.brands } : {}),
        ...(patch.shop.manualAddress !== undefined ? { manualAddress: patch.shop.manualAddress === true } : {}),
        ...(patch.shop.location ? { location: patch.shop.location } : {}),
      };
    } else {
      out[key] = patch[key];
    }
  }
  return out;
}

export const getRetailerProfile = () => httpRequest('/retailer/profile', { method: 'GET' });
export const getDraft = () => httpRequest('/onboarding/draft', { method: 'GET', onboarding: true });
export const saveDraft = (patch) =>
  httpRequest('/onboarding/draft', {
    method: 'PATCH',
    onboarding: true,
    body: pickDraftWhitelist(patch),
  });
export const resetDraft = () => httpRequest('/onboarding/draft', { method: 'DELETE', onboarding: true });
export const submitApplication = (payload = { termsAccepted: true }) =>
  httpRequest('/onboarding/submit', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { termsAccepted: Boolean(payload?.termsAccepted ?? true) },
  });
export const getApplicationStatus = () =>
  httpRequest('/onboarding/status', { method: 'GET', onboarding: true });
export const resubmitApplication = ({ note } = {}) =>
  httpRequest('/onboarding/resubmit', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: note ? { note } : {},
  });
export const activateAccount = ({ mpin, deviceId = 'pwa-web' }) =>
  httpRequest('/onboarding/activate', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { mpin, deviceId },
  });
/** Real e-Sign answers with signUrl (Digio's page); practice mode answers with an OTP session. */
export const sendAgreementOtp = () =>
  httpRequest('/onboarding/agreement/esign', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { redirectUrl: `${window.location.origin}/kyc-return` },
  });
/** Asks our server, which asks Digio. What the returning page says is never trusted. */
export async function checkAgreement({ esignSessionId }) {
  const res = await httpRequest(`/onboarding/agreement/esign/${encodeURIComponent(esignSessionId)}`, {
    method: 'GET',
    onboarding: true,
    timeoutMs: 45000, // the signed PDF is fetched in the same call
  });
  return keepLogin(res);
}
export async function signAgreement({ esignSessionId, otp }) {
  const res = await httpRequest('/onboarding/agreement/esign/verify', {
    method: 'POST',
    onboarding: true,
    idempotent: true,
    body: { esignSessionId, otp },
  });
  return keepLogin(res);
}

function keepLogin(res) {
  if (res.ok && res.data?.accessToken) {
    setAccessToken(res.data.accessToken);
    clearOnboardingToken();
  }
  return res;
}
