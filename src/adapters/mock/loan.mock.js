import { mockDelay } from './delay.js';
import { getScenarios } from './scenarios.js';
import { isValidLuhn } from '../../utils/format.js';

export async function createLoanFile(payload) {
  await mockDelay(400, 700);
  return { ok: true, data: { fileNo: `NDP-${Math.floor(4900 + Math.random() * 900)}`, currentStep: 1, ...payload } };
}

export async function verifyImei({ imei1, imei2 }) {
  await mockDelay(400, 700);
  if (getScenarios().imeiMismatch) {
    return { ok: false, code: 'IMEI_MISMATCH', message: 'IMEI does not match the scanned box label.' };
  }
  if (!isValidLuhn(imei1) || (imei2 && !isValidLuhn(imei2))) {
    return { ok: false, code: 'IMEI_INVALID', message: 'Enter valid 15-digit IMEI numbers.' };
  }
  return { ok: true, data: { verified: true, imei1, imei2 } };
}
