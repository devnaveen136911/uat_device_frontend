export const DEFAULT_SCENARIOS = {
  otpWrong: false,
  kycNameMismatch: false,
  crifTimeoutToCibil: false,
  noCreditHistory: false,
  creditRejected: false,
  imeiMismatch: false,
  mandateFailed: false,
  lockPending: false,
  tvrFailed: false,
  onboardingSentBack: false,
  onboardingRejected: false,
};

let currentScenarios = { ...DEFAULT_SCENARIOS };

export function getScenarios() {
  return { ...currentScenarios };
}

export function setScenario(key, value) {
  if (key in currentScenarios) {
    currentScenarios = { ...currentScenarios, [key]: Boolean(value) };
  }
  return getScenarios();
}

export function resetScenarios() {
  currentScenarios = { ...DEFAULT_SCENARIOS };
  return getScenarios();
}
