export const LOAN_STEPS = [
  { num: 1, title: 'Mobile & KYC', sub: 'OTP, PAN, Aadhaar', path: 'kyc', phase: 4 },
  { num: 2, title: 'Selfie & profile', sub: 'Live check & income', path: 'selfie', phase: 4 },
  { num: 3, title: 'Credit check', sub: 'CRIF / CIBIL pull', path: 'credit', phase: 4 },
  { num: 4, title: 'Approved limit', sub: 'Score & eligibility', path: 'limit', phase: 4 },
  { num: 5, title: 'Phone & EMI plan', sub: 'Scheme & down payment', path: 'scheme', phase: 4 },
  { num: 6, title: 'Scan & verify IMEI', sub: 'Box label & check', path: null, phase: 5 },
  { num: 7, title: 'e-Sign documents', sub: 'KFS, sanction, agreement', path: null, phase: 5 },
  { num: 8, title: 'Bank mandate', sub: 'UPI AutoPay / eNACH', path: null, phase: 5 },
  { num: 9, title: 'Device lock', sub: 'Register & enrol', path: null, phase: 5 },
  { num: 10, title: 'Invoice & photos', sub: 'Live capture', path: null, phase: 5 },
  { num: 11, title: 'More details', sub: 'Optional references', path: null, phase: 5 },
  { num: 12, title: 'Upfront charges', sub: 'Confirm receipt', path: null, phase: 5 },
  { num: 13, title: 'Submit file', sub: 'Send for TVR', path: null, phase: 5 },
  { num: 14, title: 'TVR call', sub: 'Tele-verification', path: null, phase: 5 },
  { num: 15, title: 'Payout / NEFT', sub: 'Credited to shop', path: null, phase: 5 },
];

export function resumeRouteForFile(file) {
  if (!file) return '/loan/new';
  const step = Number(file.currentStep || 1);
  if (step <= 1) return `/loan/${file.fileNo}/kyc`;
  if (step === 2) return `/loan/${file.fileNo}/selfie`;
  if (step === 3) return `/loan/${file.fileNo}/credit`;
  if (step === 4) return `/loan/${file.fileNo}/limit`;
  if (step === 5) return `/loan/${file.fileNo}/scheme`;
  return `/loan/${file.fileNo}/tracker`;
}
