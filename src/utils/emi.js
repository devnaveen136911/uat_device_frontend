/** Reducing-balance EMI. Demo only: real pricing comes from Namra credit policy. */
export function emiFor(principal, ratePa, months) {
  const p = Number(principal) || 0;
  const n = Number(months) || 1;
  const r = (Number(ratePa) || 0) / 12 / 100;
  if (p <= 0) return 0;
  if (r === 0) return Math.round(p / n);
  const f = (1 + r) ** n;
  return Math.round((p * r * f) / (f - 1));
}

/** Plan for a phone price with a scheme at its minimum down payment. */
export function planFor(price, scheme) {
  const down = Math.ceil((price * scheme.minDownPct) / 100 / 10) * 10;
  const loan = price - down;
  const emi = emiFor(loan, scheme.interestRatePa, scheme.tenureMonths);
  return { down, loan, emi, months: scheme.tenureMonths, fee: scheme.processingFee };
}
