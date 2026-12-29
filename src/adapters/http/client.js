import { API_BASE_URL } from '../../config/env.js';

const DEFAULT_TIMEOUT_MS = 30000;

let accessToken = null;
let onboardingToken = null;

export function setAccessToken(token) {
  accessToken = token || null;
}

export function getAccessToken() {
  return accessToken;
}

export function clearAccessToken() {
  accessToken = null;
}

export function setOnboardingToken(token) {
  onboardingToken = token || null;
}

export function getOnboardingToken() {
  return onboardingToken;
}

export function clearOnboardingToken() {
  onboardingToken = null;
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`;
}

/** Resolves relative /api/... URLs returned by the backend against API_BASE_URL's origin. */
export function resolveApiUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (!url.startsWith('/')) return url;
  try {
    const origin = new URL(API_BASE_URL, window.location.origin).origin;
    return `${origin}${url}`;
  } catch {
    return url;
  }
}

function buildUrl(path, query) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const base = `${API_BASE_URL}${cleanPath}`;
  if (!query) return base;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function mapHttpError(status, payload) {
  if (payload && typeof payload === 'object' && payload.ok === false && payload.code) {
    return {
      ok: false,
      code: payload.code,
      message: payload.message || 'Request failed. Please try again.',
      ...(payload.requestId ? { requestId: payload.requestId } : {}),
      ...(payload.missing ? { missing: payload.missing } : {}),
    };
  }
  if (status === 400) return { ok: false, code: 'VALIDATION_ERROR', message: payload?.message || 'Check the entered details and try again.' };
  if (status === 401) return { ok: false, code: 'SESSION_EXPIRED', message: 'For your safety your session expired. Log in again to continue.' };
  if (status === 403) return { ok: false, code: 'FORBIDDEN', message: 'You do not have access to this item.' };
  if (status === 404) return { ok: false, code: 'NOT_FOUND', message: 'Requested item was not found.' };
  if (status === 409) return { ok: false, code: 'STEP_NOT_ALLOWED', message: payload?.message || 'Complete the previous step first.' };
  if (status === 429) return { ok: false, code: 'RATE_LIMITED', message: 'Too many requests. Please wait a minute and try again.' };
  if (status === 503) return { ok: false, code: 'SERVICE_BUSY', message: 'Service is busy right now. Your progress is saved — please try again.' };
  return { ok: false, code: 'INTERNAL_ERROR', message: 'Something went wrong. Your progress is saved — please try again.' };
}

/** Converts a JPEG/PNG data URL (from LiveCamera) into a Blob for multipart upload. */
export async function dataUrlToBlob(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  if (!dataUrl.startsWith('data:')) return null;
  const res = await fetch(dataUrl);
  return res.blob();
}

/** Builds FormData for live-camera multipart uploads per API_CONTRACT §0. */
export async function buildPhotoFormData(photo, extraFields = {}) {
  const fd = new FormData();
  const blob = photo instanceof Blob ? photo : await dataUrlToBlob(photo?.url);
  if (blob) fd.append('photo', blob, 'capture.jpg');
  fd.append('capturedLive', String(photo?.capturedLive !== false));
  fd.append('capturedAt', photo?.capturedAt || new Date().toISOString());
  if (photo?.lat != null) fd.append('lat', String(photo.lat));
  if (photo?.lng != null) fd.append('lng', String(photo.lng));
  if (photo?.accuracy != null) fd.append('accuracy', String(photo.accuracy));
  for (const [k, v] of Object.entries(extraFields)) {
    if (v !== undefined && v !== null) fd.append(k, String(v));
  }
  return fd;
}

let refreshPromise = null;

async function tryRefreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(buildUrl('/auth/refresh'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Request-Id': makeUuid(),
          Accept: 'application/json',
        },
      });
      if (!res.ok) return null;
      const json = await res.json().catch(() => null);
      const nextToken = json?.data?.accessToken;
      if (json?.ok && nextToken) {
        setAccessToken(nextToken);
        return nextToken;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

/**
 * Shared HTTP request wrapper for all adapters/http/*.http.js.
 * Always resolves to `{ ok: true, data }` or `{ ok: false, code, message }` (never crashes UI).
 */
export async function httpRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    query,
    auth = true,
    onboarding = false,
    idempotent = false,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    formData = null,
    _retried = false,
  } = options;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      code: 'NETWORK_OFFLINE',
      message: 'You are offline. Check mobile data or Wi-Fi and try again.',
    };
  }

  const headers = {
    Accept: 'application/json',
    'X-Request-Id': makeUuid(),
  };

  if (idempotent) {
    headers['Idempotency-Key'] = makeUuid();
  }

  if (onboarding) {
    if (onboardingToken) headers.Authorization = `Bearer ${onboardingToken}`;
  } else if (auth && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const isMultipart = Boolean(formData);
  if (!isMultipart && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(buildUrl(path, query), {
      method,
      headers,
      credentials: 'include',
      body: isMultipart ? formData : body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.status === 401 && auth && !onboarding && !_retried) {
      const refreshed = await tryRefreshAccessToken();
      if (refreshed) {
        return httpRequest(path, { ...options, _retried: true });
      }
      clearAccessToken();
      return {
        ok: false,
        code: 'SESSION_EXPIRED',
        message: 'For your safety your session expired. Log in again to continue.',
      };
    }

    const contentType = res.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await res.json().catch(() => null) : null;

    if (!res.ok) {
      return mapHttpError(res.status, payload);
    }

    if (payload && typeof payload === 'object' && 'ok' in payload) {
      return payload;
    }

    return { ok: true, data: payload };
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        code: 'TIMEOUT',
        message: 'Request took too long. Your progress is saved — please try again.',
      };
    }
    return {
      ok: false,
      code: 'SERVICE_BUSY',
      message: 'Service is busy or unreachable. Your progress is saved — please try again.',
    };
  }
}

export function stubNotImplemented(name) {
  return async () => ({
    ok: false,
    code: 'NOT_IMPLEMENTED',
    message: `Service "${name}" is not connected to a live backend yet.`,
  });
}
