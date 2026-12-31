import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/kyc.mock.js';
import * as httpAdapter from '../adapters/http/kyc.http.js';

const adapter = isServiceMock('kyc') ? mockAdapter : httpAdapter;

export const verifyGstin = (...args) => adapter.verifyGstin(...args);
export const verifyBusiness = (...args) => adapter.verifyBusiness(...args);
export const getKycOptions = (...args) => adapter.getKycOptions(...args);
export const resetOwner = (...args) => adapter.resetOwner(...args);
export const startDigilocker = (...args) => adapter.startDigilocker(...args);
export const checkDigilocker = (...args) => adapter.checkDigilocker(...args);
export const verifyPan = (...args) => adapter.verifyPan(...args);
export const sendAadhaarOtp = (...args) => adapter.sendAadhaarOtp(...args);
export const verifyAadhaarOtp = (...args) => adapter.verifyAadhaarOtp(...args);
export const matchSelfie = (...args) => adapter.matchSelfie(...args);
export const lookupIfsc = (...args) => adapter.lookupIfsc(...args);
export const verifyBankAccount = (...args) => adapter.verifyBankAccount(...args);
export const sendEmailCode = (...args) => adapter.sendEmailCode(...args);
export const verifyEmailCode = (...args) => adapter.verifyEmailCode(...args);
export const reverseGeocode = (...args) => adapter.reverseGeocode(...args);
export const uploadPhoto = (...args) => adapter.uploadPhoto(...args);
