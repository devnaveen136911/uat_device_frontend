/**
 * DigiLocker and Digio's e-Sign page open in the app's own window, so the app is closed for a moment and started again when the owner comes back.
 * The registration session normally lives only in memory. For this one trip it is kept in sessionStorage (this window only) and
 * removed as soon as the app is back.
 */
import { getOnboardingToken, setOnboardingToken } from '../../adapters/http/client.js';

const KEY = 'ndp_kyc_trip';
const MAX_AGE_MS = 30 * 60 * 1000;
const FILE_NO_RE = /^[A-Z]{2,6}-\d{3,12}$/;
export const RETURN_PATH = '/kyc-return';

let trip = null; // { flow, fileNo?, kycSessionId, finished } after coming back

/** The registration screen each trip comes back to. */
const REGISTER_PAGE = { onboarding: '/register/owner', agreement: '/register/esign' };

export function leaveForKyc({ kycSessionId, url, flow = 'onboarding', fileNo }) {
  if (!kycSessionId || !url) return false;
  let payload;
  if (flow === 'loan') {
    const cleanFileNo = String(fileNo || '').trim();
    if (!FILE_NO_RE.test(cleanFileNo)) return false;
    // Never keep any token, Aadhaar number or customer detail for a loan trip; refresh cookie restores retailer login.
    payload = { flow: 'loan', fileNo: cleanFileNo, kycSessionId, at: Date.now() };
  } else {
    payload = { flow: REGISTER_PAGE[flow] ? flow : 'onboarding', kycSessionId, token: getOnboardingToken(), at: Date.now() };
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    return false; // without it the user would have to start again, so do not leave
  }
  window.location.assign(url);
  return true;
}

/** Called once before the app is drawn. */
export function comeBackFromKyc() {
  const onReturnPage = window.location.pathname === RETURN_PATH;
  const status = new URLSearchParams(window.location.search).get('status');
  let saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    sessionStorage.removeItem(KEY);
  } catch {
    saved = null;
  }
  if (saved?.flow === 'loan') {
    const validFileNo = typeof saved.fileNo === 'string' && FILE_NO_RE.test(saved.fileNo);
    const usable = validFileNo && saved.kycSessionId && Date.now() - saved.at < MAX_AGE_MS;
    if (usable) {
      trip = {
        flow: 'loan',
        fileNo: saved.fileNo,
        kycSessionId: saved.kycSessionId,
        finished: onReturnPage && (!status || status === 'success'),
      };
    }
    if (usable || onReturnPage) {
      window.history.replaceState(null, '', usable ? `/loan/${encodeURIComponent(saved.fileNo)}/kyc` : '/files');
    }
    return;
  }
  const usable = saved?.token && saved.kycSessionId && Date.now() - saved.at < MAX_AGE_MS;
  if (usable) {
    setOnboardingToken(saved.token);
    trip = { flow: REGISTER_PAGE[saved.flow] ? saved.flow : 'onboarding', kycSessionId: saved.kycSessionId, finished: onReturnPage && (!status || status === 'success') };
  }
  if (usable || onReturnPage) window.history.replaceState(null, '', usable ? REGISTER_PAGE[trip.flow] : '/register');
}

export const getKycTrip = () => trip;
export function endKycTrip() {
  trip = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // nothing was kept
  }
}
