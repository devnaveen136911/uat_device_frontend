export const LOAN_STEPS = [
  { num: 1, title: 'Mobile & KYC', sub: 'OTP, PAN, Aadhaar', path: 'kyc', phase: 4 },
  { num: 2, title: 'Selfie & profile', sub: 'Live check & income', path: 'selfie', phase: 4 },
  { num: 3, title: 'Credit check', sub: 'CRIF / CIBIL pull', path: 'credit', phase: 4 },
  { num: 4, title: 'Approved limit', sub: 'Score & eligibility', path: 'limit', phase: 4 },
  { num: 5, title: 'Phone & EMI plan', sub: 'Scheme & down payment', path: 'scheme', phase: 4 },
  { num: 6, title: 'Scan & verify IMEI', sub: 'Box label & check', path: 'imei', phase: 5 },
  { num: 7, title: 'e-Sign documents', sub: 'KFS, sanction, agreement', path: 'esign', phase: 5 },
  { num: 8, title: 'Bank mandate', sub: 'UPI AutoPay / eNACH', path: 'mandate', phase: 5 },
  { num: 9, title: 'Device lock', sub: 'Register & enrol', path: 'lock', phase: 5 },
  { num: 10, title: 'Invoice & photos', sub: 'Live capture', path: 'docs', phase: 5 },
  { num: 11, title: 'More details', sub: 'Optional references', path: 'more', phase: 5 },
  { num: 12, title: 'Upfront charges', sub: 'Confirm receipt', path: 'charges', phase: 5 },
  { num: 13, title: 'Submit file', sub: 'Send for TVR', path: 'submitted', phase: 5 },
  { num: 14, title: 'TVR call', sub: 'Tele-verification', path: 'tvr', phase: 5 },
  { num: 15, title: 'Payout / NEFT', sub: 'Credited to shop', path: 'payout', phase: 5 },
];

export function resumeRouteForFile(file) {
  if (!file) return '/loan/new';
  const step = Number(file.currentStep || 1);
  if (step <= 1) return `/loan/${file.fileNo}/kyc`;
  if (step === 2) return `/loan/${file.fileNo}/selfie`;
  if (step === 3) return `/loan/${file.fileNo}/credit`;
  if (step === 4) return `/loan/${file.fileNo}/limit`;
  if (step === 5) return `/loan/${file.fileNo}/scheme`;
  if (step === 6) return `/loan/${file.fileNo}/imei`;
  if (step === 7) return `/loan/${file.fileNo}/esign`;
  if (step === 8) return `/loan/${file.fileNo}/mandate`;
  if (step === 9) return `/loan/${file.fileNo}/lock`;
  if (step === 10) return `/loan/${file.fileNo}/docs`;
  if (step === 11) return `/loan/${file.fileNo}/more`;
  if (step === 12) return `/loan/${file.fileNo}/charges`;
  if (step === 13) return `/loan/${file.fileNo}/submitted`;
  if (step === 14) return `/loan/${file.fileNo}/tvr`;
  return `/loan/${file.fileNo}/payout`;
}
