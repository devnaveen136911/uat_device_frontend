/** Customer loan (15 steps) grouped into the stages shown on File details. */
export const STAGES = [
  { from: 1, to: 1, title: 'Mobile & consent', done: 'OTP verified' },
  { from: 2, to: 2, title: 'Customer KYC', done: 'PAN, Aadhaar & live selfie verified' },
  { from: 3, to: 4, title: 'Credit check', done: 'Score and limit received' },
  { from: 5, to: 5, title: 'Phone & EMI plan', done: 'Phone and scheme selected' },
  { from: 6, to: 7, title: 'IMEI & e-Sign', done: 'IMEI matched, documents signed' },
  { from: 8, to: 9, title: 'Mandate & device lock', done: 'Auto-debit and lock active' },
  { from: 10, to: 13, title: 'Documents & submit', done: 'Submitted to Namra' },
  { from: 14, to: 15, title: 'TVR & payout', done: 'Verified and paid' },
];

/** Index of the stage that holds the given step. */
export function stageIndex(step) {
  const i = STAGES.findIndex((s) => step >= s.from && step <= s.to);
  return i === -1 ? 0 : i;
}

export const STATUS_GROUP = {
  pending: 'in-process',
  process: 'in-process',
  approved: 'completed',
  cancelled: 'cancelled',
  rejected: 'rejected',
};
