/**
 * DigiLocker opens in the app's own window, so the app is closed for a moment and started again when the owner comes back.
 * The registration session normally lives only in memory. For this one trip it is kept in sessionStorage (this window only) and
 * removed as soon as the app is back.
 */
import { getOnboardingToken, setOnboardingToken } from '../../adapters/http/client.js';

const KEY = 'ndp_kyc_trip';
const MAX_AGE_MS = 30 * 60 * 1000;
export const RETURN_PATH = '/kyc-return';

let trip = null; // { kycSessionId, finished } after coming back

export function leaveForKyc({ kycSessionId, url }) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ kycSessionId, token: getOnboardingToken(), at: Date.now() }));
  } catch {
    return false; // without it the owner would have to start again, so do not leave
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
  const usable = saved?.token && saved.kycSessionId && Date.now() - saved.at < MAX_AGE_MS;
  if (usable) {
    setOnboardingToken(saved.token);
    trip = { kycSessionId: saved.kycSessionId, finished: onReturnPage && (!status || status === 'success') };
  }
  if (usable || onReturnPage) window.history.replaceState(null, '', usable ? '/register/owner' : '/register');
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
