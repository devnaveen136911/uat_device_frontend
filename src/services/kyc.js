import { isMockMode } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/kyc.mock.js';
import * as httpAdapter from '../adapters/http/kyc.http.js';

const adapter = isMockMode ? mockAdapter : httpAdapter;

export const verifyGstin = (...args) => adapter.verifyGstin(...args);
export const verifyPan = (...args) => adapter.verifyPan(...args);
export const verifyAadhaarOtp = (...args) => adapter.verifyAadhaarOtp(...args);
