export function formatRs(amount) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return 'Rs 0';
  return `Rs ${Math.round(num).toLocaleString('en-IN')}`;
}

export function isValidLuhn(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length !== 15) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export function maskMobile(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length < 4) return 'XXXXXX0000';
  return `XXXXXX${digits.slice(-4)}`;
}
