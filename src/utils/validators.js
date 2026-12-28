// Client-side format checks. Real verification happens in the service layer (mock now, API later).

export const onlyDigits = (v, max) => String(v || '').replace(/\D/g, '').slice(0, max ?? 99);
export const upper = (v, max) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, max ?? 99);

export const isMobile = (v) => /^[6-9]\d{9}$/.test(String(v || ''));
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
export const isPan = (v) => /^[A-Z]{5}\d{4}[A-Z]$/.test(String(v || ''));
// 2-digit state code + PAN + entity no. + 'Z' + checksum char
export const isGstin = (v) => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(v || ''));
export const isIfsc = (v) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(String(v || ''));
export const isAadhaar = (v) => /^[2-9]\d{11}$/.test(String(v || ''));
export const isAccountNo = (v) => /^\d{9,18}$/.test(String(v || ''));

export const maskTail = (v, keep = 4) => {
  const s = String(v || '');
  if (s.length <= keep) return s;
  return `${'X'.repeat(Math.min(8, s.length - keep))}${s.slice(-keep)}`;
};
