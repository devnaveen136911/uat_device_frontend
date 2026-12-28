import { mockDelay } from './delay.js';
import { getScenarios } from './scenarios.js';
import { getStore, updateStore } from './store.js';

const AUTO_APPROVE_MS = 5000;

const emptyDraft = () => ({
  step: 'mobile',
  mobile: '',
  mobileVerified: false,
  consent: false,
  email: '',
  emailVerified: false,
  hasGst: null, // true | false
  gst: null, // { gstin, pan, legalName, tradeName, constitution, status, address }
  noGst: { pan: '', panName: '', panVerified: false, shopName: '', address: '', proofs: [] },
  owner: { aadhaarLast4: '', name: '', verified: false, selfie: null, faceScore: null },
  bank: { holder: '', accountLast4: '', ifsc: '', bankName: '', branch: '', verified: false, nameAtBank: '' },
  shop: { photos: {}, location: null, address: '', brands: [] },
  application: null, // { id, submittedAt, status }
  retailerCode: '',
  mpinSet: false,
  agreementRead: false,
  agreementSigned: false,
  signedAt: null,
});

export async function getRetailerProfile() {
  await mockDelay(150, 300);
  return { ok: true, data: getStore().retailer };
}

export async function getDraft() {
  await mockDelay(60, 120);
  return { ok: true, data: getStore().onboarding || emptyDraft() };
}

export async function saveDraft(patch) {
  const next = updateStore((s) => {
    const cur = s.onboarding || emptyDraft();
    return { ...s, onboarding: { ...cur, ...patch } };
  });
  return { ok: true, data: next.onboarding };
}

export async function resetDraft() {
  updateStore((s) => ({ ...s, onboarding: emptyDraft() }));
  return { ok: true, data: emptyDraft() };
}

export async function submitApplication() {
  await mockDelay(700, 1100);
  const id = `NDP-APP-${String(Date.now()).slice(-6)}`;
  const application = { id, submittedAt: Date.now(), status: 'UNDER_REVIEW' };
  updateStore((s) => ({ ...s, onboarding: { ...(s.onboarding || emptyDraft()), application } }));
  return { ok: true, data: application };
}

/** Mock review: approves AUTO_APPROVE_MS after submit, unless a scenario forces sent-back / rejected. */
export async function getApplicationStatus() {
  await mockDelay(150, 300);
  const d = getStore().onboarding;
  if (!d?.application) return { ok: false, code: 'NO_APPLICATION', message: 'No application submitted yet.' };
  const sc = getScenarios();
  const done = Date.now() - d.application.submittedAt >= AUTO_APPROVE_MS;
  let status = 'UNDER_REVIEW';
  let reason = '';
  if (done) {
    if (sc.onboardingRejected) {
      status = 'REJECTED';
      reason = 'Shop could not be verified at the given address.';
    } else if (sc.onboardingSentBack) {
      status = 'SENT_BACK';
      reason = 'Shop board photo is not clear. Please retake it.';
    } else status = 'APPROVED';
  }
  if (status !== d.application.status) {
    updateStore((s) => ({ ...s, onboarding: { ...s.onboarding, application: { ...s.onboarding.application, status, reason } } }));
  }
  return { ok: true, data: { ...d.application, status, reason, reviewEtaSec: Math.max(0, Math.ceil((AUTO_APPROVE_MS - (Date.now() - d.application.submittedAt)) / 1000)) } };
}

export async function resubmitApplication() {
  await mockDelay(500, 800);
  updateStore((s) => ({
    ...s,
    onboarding: { ...s.onboarding, application: { ...s.onboarding.application, status: 'UNDER_REVIEW', submittedAt: Date.now(), reason: '' } },
  }));
  return { ok: true, data: getStore().onboarding.application };
}

export async function activateAccount({ mpin }) {
  await mockDelay(500, 800);
  if (!/^\d{4}$/.test(String(mpin || ''))) return { ok: false, code: 'MPIN_INVALID', message: 'MPIN must be 4 digits.' };
  if (/^(\d)\1{3}$/.test(mpin)) return { ok: false, code: 'MPIN_WEAK', message: 'Avoid same digits like 1111. Choose another MPIN.' };
  const code = `NDP-R-${String(Date.now()).slice(-4)}`;
  updateStore((s) => ({ ...s, onboarding: { ...s.onboarding, retailerCode: code, mpinSet: true } }));
  return { ok: true, data: { retailerCode: code } };
}

export async function sendAgreementOtp() {
  await mockDelay(500, 800);
  return { ok: true, data: { sent: true, via: 'Aadhaar-linked mobile', demoOtp: '123456' } };
}

/** Signs the dealer agreement and turns the onboarding draft into the logged-in retailer. */
export async function signAgreement({ otp }) {
  await mockDelay(700, 1100);
  if (getScenarios().otpWrong || String(otp) !== '123456') {
    return { ok: false, code: 'OTP_INVALID', message: 'Incorrect e-Sign OTP. Demo OTP is 123456.' };
  }
  const signedAt = new Date().toISOString();
  const next = updateStore((s) => {
    const d = s.onboarding;
    const shopName = d.hasGst ? d.gst?.tradeName || d.gst?.legalName : d.noGst.shopName;
    const retailer = {
      ...s.retailer,
      code: d.retailerCode || s.retailer.code,
      shopName: shopName || s.retailer.shopName,
      ownerName: d.owner.name || s.retailer.ownerName,
      mobileMasked: d.mobile ? `XXXXXX${d.mobile.slice(-4)}` : s.retailer.mobileMasked,
      email: d.email || s.retailer.email,
      hasGst: Boolean(d.hasGst),
      gstin: d.hasGst ? d.gst?.gstin : '',
      pan: d.hasGst ? d.gst?.pan : d.noGst.pan,
      aadhaarLast4: d.owner.aadhaarLast4 || s.retailer.aadhaarLast4,
      bank: d.bank?.verified ? { bankName: d.bank.bankName, accountLast4: d.bank.accountLast4, ifsc: d.bank.ifsc } : s.retailer.bank,
      status: 'APPROVED',
      agreementSigned: true,
    };
    const session = { authenticated: true, method: 'onboarding', loginId: retailer.code, loggedInAt: signedAt, retailerCode: retailer.code };
    return { ...s, retailer, session, onboarding: { ...d, agreementSigned: true, signedAt } };
  });
  return { ok: true, data: { signedAt, retailer: next.retailer, session: next.session } };
}
