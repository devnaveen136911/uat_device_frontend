import { mockDelay } from './delay.js';
import { checkTechnicalScenario, getScenarios, isVendorSlow } from './scenarios.js';
import { getStore, updateStore } from './store.js';
import { isValidLuhn, maskMobile } from '../../utils/format.js';

function nextFileNo(files) {
  const nums = (files || [])
    .map((f) => Number(String(f.fileNo || '').replace(/\D/g, '')))
    .filter((n) => Number.isFinite(n));
  const max = nums.length ? Math.max(...nums) : 4824;
  return `NDP-${max + 1}`;
}

export async function createLoanFile({ mobile, customerName, productId } = {}) {
  await mockDelay(400, 700);
  const now = new Date().toISOString();
  let created;
  updateStore((s) => {
    const fileNo = nextFileNo(s.files);
    const product = productId ? s.products.find((p) => p.id === productId) : null;
    created = {
      fileNo,
      customerName: String(customerName || 'New Customer').trim(),
      mobileMasked: maskMobile(mobile),
      pan: null,
      aadhaarLast4: null,
      productId: product?.id || null,
      productName: product ? `${product.brand} ${product.model}` : 'Not selected yet',
      price: product?.price || 0,
      loanAmount: 0,
      downPayment: 0,
      schemeId: null,
      tenureMonths: null,
      emiAmount: 0,
      currentStep: 1,
      subStep: 'kyc',
      status: 'pending',
      statusLabel: 'KYC pending',
      nextAction: 'Verify PAN & Aadhaar',
      consentMobileAt: now,
      createdAt: now,
      updatedAt: now,
    };
    return {
      ...s,
      files: [created, ...s.files],
    };
  });
  return { ok: true, data: created };
}

export async function saveLoanStep(fileNo, patch) {
  await mockDelay(120, 260);
  let updated = null;
  updateStore((s) => {
    const idx = s.files.findIndex((f) => f.fileNo === fileNo);
    if (idx === -1) return s;
    updated = {
      ...s.files[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    const files = [...s.files];
    files[idx] = updated;
    return { ...s, files };
  });
  if (!updated) {
    return { ok: false, code: 'FILE_NOT_FOUND', message: 'Customer file not found.' };
  }
  return { ok: true, data: updated };
}

export async function verifyCustomerPan({ pan }) {
  await mockDelay(isVendorSlow() ? 1600 : 550, isVendorSlow() ? 2200 : 900);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  const clean = String(pan || '').trim().toUpperCase();
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(clean)) {
    return { ok: false, code: 'PAN_INVALID', message: 'Enter PAN in format AAAAA9999A.' };
  }
  if (getScenarios().kycNameMismatch) {
    return { ok: false, code: 'KYC_NAME_MISMATCH', message: 'Name on PAN does not match Aadhaar. Check and retry.' };
  }
  return {
    ok: true,
    data: { pan: clean, panName: 'RAVI KUMAR VERMA', status: 'Valid', verified: true, backupUsed: isVendorSlow() },
  };
}

export async function sendCustomerAadhaarOtp({ aadhaar }) {
  await mockDelay(isVendorSlow() ? 1500 : 500, isVendorSlow() ? 2100 : 800);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (!/^[2-9]\d{11}$/.test(String(aadhaar || ''))) {
    return { ok: false, code: 'AADHAAR_INVALID', message: 'Enter a valid 12-digit Aadhaar number.' };
  }
  return {
    ok: true,
    data: {
      sent: true,
      last4: String(aadhaar).slice(-4),
      kycSessionId: `kyc_demo_${Date.now()}`,
      demoOtp: '123456',
      backupUsed: isVendorSlow(),
    },
  };
}

export async function getHealth() {
  return { ok: true, data: { kycModes: { digilocker: 'fake' } } };
}

export async function startCustomerDigilocker() {
  return { ok: false, code: 'STEP_NOT_ALLOWED', message: 'Use Aadhaar OTP in demo mode.' };
}

export async function checkCustomerDigilocker() {
  return { ok: false, code: 'STEP_NOT_ALLOWED', message: 'Use Aadhaar OTP in demo mode.' };
}

export async function verifyCustomerAadhaarOtp({ otp }) {
  await mockDelay(isVendorSlow() ? 1500 : 550, isVendorSlow() ? 2100 : 850);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().otpWrong || String(otp) !== '123456') {
    return { ok: false, code: 'OTP_INVALID', message: 'Incorrect Aadhaar OTP. Demo OTP is 123456.' };
  }
  if (getScenarios().kycNameMismatch) {
    return { ok: false, code: 'KYC_NAME_MISMATCH', message: 'Name on Aadhaar does not match PAN. Use customer’s own Aadhaar.' };
  }
  return {
    ok: true,
    data: {
      verified: true,
      name: 'Ravi Kumar Verma',
      dob: '14/05/1994',
      gender: 'Male',
      address: '12, Demo Nagar, Satellite, Ahmedabad 380015',
      backupUsed: isVendorSlow(),
    },
  };
}

export async function verifyImei({ imei1, imei2 }) {
  await mockDelay(400, 700);
  const tech = checkTechnicalScenario();
  if (tech) return tech;
  if (getScenarios().imeiMismatch) {
    return { ok: false, code: 'IMEI_MISMATCH', message: 'IMEI does not match the scanned box label.' };
  }
  if (!isValidLuhn(imei1) || (imei2 && !isValidLuhn(imei2))) {
    return { ok: false, code: 'IMEI_INVALID', message: 'Enter valid 15-digit IMEI numbers.' };
  }
  return { ok: true, data: { verified: true, imei1, imei2 } };
}

export async function getLoanFile(fileNo) {
  await mockDelay(100, 220);
  const found = getStore().files.find((f) => f.fileNo === fileNo);
  if (!found) return { ok: false, code: 'FILE_NOT_FOUND', message: 'Customer file not found.' };
  return { ok: true, data: found };
}

export async function completePayout(fileNo) {
  await mockDelay(600, 900);
  const utr = `DEMO${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date().toISOString();
  let updated = null;
  updateStore((s) => {
    const idx = s.files.findIndex((f) => f.fileNo === fileNo);
    if (idx === -1) return s;
    const f = s.files[idx];
    updated = {
      ...f,
      utr,
      paidAt: now,
      currentStep: 15,
      status: 'approved',
      statusLabel: 'Paid',
      nextAction: 'View payout details',
      updatedAt: now,
    };
    const files = [...s.files];
    files[idx] = updated;
    const notif = {
      id: `n-${Date.now()}`,
      title: `Payout credited: ${fileNo}`,
      body: `Rs ${Number(f.loanAmount || 0).toLocaleString('en-IN')} credited via NEFT (${utr}).`,
      read: false,
      at: now,
      link: `/files/${fileNo}`,
    };
    return { ...s, files, notifications: [notif, ...(s.notifications || [])] };
  });
  if (!updated) return { ok: false, code: 'FILE_NOT_FOUND', message: 'Customer file not found.' };
  return { ok: true, data: updated };
}

export async function cancelLoanFile(fileNo, reason) {
  await mockDelay(400, 650);
  const now = new Date().toISOString();
  let updated = null;
  updateStore((s) => {
    const idx = s.files.findIndex((f) => f.fileNo === fileNo);
    if (idx === -1) return s;
    updated = {
      ...s.files[idx],
      status: 'cancelled',
      statusLabel: 'Cancelled',
      nextAction: 'File closed',
      cancelReason: reason || 'Cancelled by retailer.',
      updatedAt: now,
    };
    const files = [...s.files];
    files[idx] = updated;
    return { ...s, files };
  });
  if (!updated) return { ok: false, code: 'FILE_NOT_FOUND', message: 'Customer file not found.' };
  return { ok: true, data: updated };
}

export async function uploadPhoto(fileNo, kind, photo) {
  await mockDelay(120, 260);
  return {
    ok: true,
    data: {
      photoId: `mock_${fileNo}_${kind}_${Date.now()}`,
      url: photo?.url || '',
    },
  };
}

export async function submitFile(fileNo, { chargesConfirmed = true } = {}) {
  return saveLoanStep(fileNo, {
    chargesConfirmed: Boolean(chargesConfirmed),
    submittedAt: new Date().toISOString(),
    currentStep: 14,
    status: 'process',
    statusLabel: 'TVR in progress',
    nextAction: 'Verification call active',
  });
}

export async function getTvrStatus(fileNo) {
  await mockDelay(250, 450);
  if (getScenarios().tvrFailed) {
    return { ok: true, data: { fileNo, status: 'FAILED', reason: 'Customer did not answer.' } };
  }
  return { ok: true, data: { fileNo, status: 'APPROVED', at: new Date().toISOString() } };
}
