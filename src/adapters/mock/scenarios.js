export const SCENARIO_META = [
  { key: 'otpWrong', label: 'OTP fails', desc: 'Forces every OTP check to return OTP_INVALID.' },
  { key: 'kycNameMismatch', label: 'KYC name mismatch', desc: 'PAN and Aadhaar names do not match.' },
  { key: 'vendorSlow', label: 'Service slow (backup switch)', desc: 'Shows "taking longer than usual, trying again" and switches to backup silently.' },
  { key: 'vendorDown', label: 'Both services down', desc: 'Shows "your progress is saved, try again later" with retry.' },
  { key: 'serviceBusy', label: 'Service busy', desc: 'Returns SERVICE_BUSY on verification calls with retry.' },
  { key: 'sessionExpired', label: 'Session expired', desc: 'Shows session-expired dialog while keeping saved progress.' },
  { key: 'crifTimeoutToCibil', label: 'Credit primary timeout', desc: 'Primary bureau times out; backup bureau responds cleanly.' },
  { key: 'noCreditHistory', label: 'No credit history (NTC)', desc: 'Returns no bureau report with Rs 15,000 starter limit.' },
  { key: 'creditRejected', label: 'Credit rejected', desc: 'Returns score 612 and rejected decision.' },
  { key: 'imeiMismatch', label: 'IMEI mismatch', desc: 'Box scan verification fails (2 tries lead to manual entry).' },
  { key: 'mandateFailed', label: 'Mandate failed', desc: 'Bank auto-debit mandate fails with retry/switch options.' },
  { key: 'lockPending', label: 'Lock pending', desc: 'Device lock enrolment stays pending until retried.' },
  { key: 'tvrFailed', label: 'TVR call failed', desc: 'Tele-verification fails with retry option.' },
  { key: 'onboardingSentBack', label: 'Onboarding sent back', desc: 'Retailer application is sent back for unclear photo.' },
  { key: 'onboardingRejected', label: 'Onboarding rejected', desc: 'Retailer application is rejected.' },
];

export const DEFAULT_SCENARIOS = Object.fromEntries(SCENARIO_META.map((s) => [s.key, false]));

let currentScenarios = { ...DEFAULT_SCENARIOS };
const listeners = new Set();

function notify() {
  const snap = { ...currentScenarios };
  listeners.forEach((fn) => fn(snap));
}

export function getScenarios() {
  return { ...currentScenarios };
}

export function setScenario(key, value) {
  if (key in currentScenarios) {
    currentScenarios = { ...currentScenarios, [key]: Boolean(value) };
    notify();
  }
  return getScenarios();
}

export function resetScenarios() {
  currentScenarios = { ...DEFAULT_SCENARIOS };
  notify();
  return getScenarios();
}

export function subscribeScenarios(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Shared technical failure guard for mock adapters (no vendor names shown to users). */
export function checkTechnicalScenario() {
  if (currentScenarios.sessionExpired) {
    return {
      ok: false,
      code: 'SESSION_EXPIRED',
      message: 'For your safety your session expired. Log in again to continue from this step.',
    };
  }
  if (currentScenarios.serviceBusy) {
    return {
      ok: false,
      code: 'SERVICE_BUSY',
      message: 'Service is busy right now. Your progress is saved. Please try again in a minute.',
    };
  }
  if (currentScenarios.vendorDown) {
    return {
      ok: false,
      code: 'VENDOR_UNAVAILABLE',
      message: 'Verification service is temporarily unavailable. Your progress is saved — try again later.',
    };
  }
  return null;
}

export function isVendorSlow() {
  return Boolean(currentScenarios.vendorSlow);
}
