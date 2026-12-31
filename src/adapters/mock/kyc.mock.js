import { mockDelay } from './delay.js';
import { checkTechnicalScenario, getScenarios, isVendorSlow } from './scenarios.js';

const FAKE_BUSINESS = {
  legalName: 'SHREE SAI MOBILE POINT',
  tradeName: 'Shree Sai Mobile Point',
  constitution: 'Proprietorship',
  status: 'Active',
  address: 'Shop 12, Demo Market, Ahmedabad, Gujarat 380009',
};

const IFSC_BANKS = {
  SBIN: 'State Bank of India',
  HDFC: 'HDFC Bank',
  ICIC: 'ICICI Bank',
  UTIB: 'Axis Bank',
  PUNB: 'Punjab National Bank',
  BARB: 'Bank of Baroda',
  KKBK: 'Kotak Mahindra Bank',
};

export async function verifyGstin({ gstin }) {
  await mockDelay(700, 1100);
  const clean = String(gstin || '').trim().toUpperCase();
  if (clean.length !== 15) return { ok: false, code: 'GSTIN_INVALID', message: 'Enter a valid 15-character GSTIN.' };
  if (clean.startsWith('99')) return { ok: false, code: 'GSTIN_NOT_FOUND', message: 'GSTIN not found on the GST portal. Check and try again.' };
  return { ok: true, data: { gstin: clean, pan: clean.slice(2, 12), ...FAKE_BUSINESS } };
}

export async function verifyPan({ pan }) {
  await mockDelay(isVendorSlow() ? 1800 : 600, isVendorSlow() ? 2400 : 900);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  const clean = String(pan || '').trim().toUpperCase();
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(clean)) return { ok: false, code: 'PAN_INVALID', message: 'Enter PAN in format AAAAA9999A.' };
  return { ok: true, data: { pan: clean, name: 'RAMESH SHARMA', status: 'Valid', verified: true, backupUsed: isVendorSlow() } };
}

export async function verifyBusiness({ docType, number }) {
  await mockDelay(700, 1100);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (String(number || '').endsWith('0000')) return { ok: false, code: 'BUSINESS_NOT_FOUND', message: 'No business was found for this number. Check it and try again.' };
  return { ok: true, data: { docType, number, name: FAKE_BUSINESS.tradeName, address: FAKE_BUSINESS.address, verified: true, practice: true } };
}

export const getKycOptions = async () => ({ ok: true, data: { ownerKyc: 'AADHAAR_OTP', udyamByPan: false } });
export const resetOwner = async () => ({ ok: true, data: {} });
const noDigilocker = async () => ({ ok: false, code: 'NOT_IMPLEMENTED', message: 'DigiLocker is not part of the demo.' });
export const startDigilocker = noDigilocker;
export const checkDigilocker = noDigilocker;

export async function sendAadhaarOtp({ aadhaar }) {
  await mockDelay(isVendorSlow() ? 1600 : 600, isVendorSlow() ? 2200 : 900);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (!/^[2-9]\d{11}$/.test(String(aadhaar || ''))) return { ok: false, code: 'AADHAAR_INVALID', message: 'Enter a valid 12-digit Aadhaar number.' };
  return { ok: true, data: { sent: true, last4: String(aadhaar).slice(-4), demoOtp: '123456', backupUsed: isVendorSlow() } };
}

export async function verifyAadhaarOtp({ otp }) {
  await mockDelay(isVendorSlow() ? 1600 : 600, isVendorSlow() ? 2200 : 900);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().otpWrong || String(otp) !== '123456') {
    return { ok: false, code: 'OTP_INVALID', message: 'Incorrect Aadhaar OTP. Demo OTP is 123456.' };
  }
  if (getScenarios().kycNameMismatch) {
    return { ok: false, code: 'KYC_NAME_MISMATCH', message: 'Name on Aadhaar does not match PAN. Use the owner’s own Aadhaar.' };
  }
  return { ok: true, data: { name: 'Ramesh Sharma', dob: 'XX/XX/1988', gender: 'M', verified: true, backupUsed: isVendorSlow() } };
}

export async function matchSelfie() {
  await mockDelay(900, 1400);
  return { ok: true, data: { score: 92, matched: true, live: true } };
}

export async function lookupIfsc({ ifsc }) {
  await mockDelay(300, 500);
  const clean = String(ifsc || '').toUpperCase();
  const bank = IFSC_BANKS[clean.slice(0, 4)];
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(clean)) return { ok: false, code: 'IFSC_INVALID', message: 'IFSC must look like SBIN0001234.' };
  return { ok: true, data: { ifsc: clean, bankName: bank || 'Demo Co-operative Bank', branch: 'Navrangpura, Ahmedabad' } };
}

/** Penny drop: sends Rs 1 and compares the name at bank. */
export async function verifyBankAccount({ accountNo, ifsc }) {
  await mockDelay(1400, 2000);
  if (!/^\d{9,18}$/.test(String(accountNo || ''))) return { ok: false, code: 'ACCOUNT_INVALID', message: 'Account number must be 9 to 18 digits.' };
  if (String(accountNo).endsWith('0000')) return { ok: false, code: 'BANK_ACCOUNT_NOT_FOUND', message: 'Bank says this account does not exist. Check the number.' };
  return { ok: true, data: { nameAtBank: 'SHREE SAI MOBILE POINT', nameMatchScore: 96, ifsc, accountLast4: String(accountNo).slice(-4) } };
}

export async function sendEmailCode({ email }) {
  await mockDelay(400, 700);
  return { ok: true, data: { sent: true, email, demoOtp: '123456' } };
}

export async function verifyEmailCode({ otp }) {
  await mockDelay(400, 700);
  if (String(otp) !== '123456') return { ok: false, code: 'OTP_INVALID', message: 'Incorrect code. Demo code is 123456.' };
  return { ok: true, data: { verified: true } };
}

export async function reverseGeocode({ lat, lng }) {
  await mockDelay(300, 600);
  return { ok: true, data: { address: `Near Demo Market, Ahmedabad, Gujarat (${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)})` } };
}

export async function uploadPhoto(kind, photo) {
  await mockDelay(120, 260);
  return {
    ok: true,
    data: {
      photoId: `mock_${kind || 'photo'}_${Date.now()}`,
      url: photo?.url || '',
    },
  };
}
