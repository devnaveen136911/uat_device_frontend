import { isMockMode } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/loan.mock.js';
import * as httpAdapter from '../adapters/http/loan.http.js';
import { getScenarios } from '../adapters/mock/scenarios.js';

const adapter = isMockMode ? mockAdapter : httpAdapter;

export const createLoanFile = (...args) => adapter.createLoanFile(...args);
export const saveLoanStep = (...args) => adapter.saveLoanStep(...args);
export const getLoanFile = (...args) => adapter.getLoanFile(...args);
export const verifyCustomerPan = (...args) => adapter.verifyCustomerPan(...args);
export const sendCustomerAadhaarOtp = (...args) => adapter.sendCustomerAadhaarOtp(...args);
export const verifyCustomerAadhaarOtp = (...args) => adapter.verifyCustomerAadhaarOtp(...args);
export const verifyImei = (...args) => adapter.verifyImei(...args);
export const completePayout = (...args) => adapter.completePayout(...args);
export const cancelLoanFile = (...args) => adapter.cancelLoanFile(...args);
export const isTvrFailSimulated = () => (isMockMode ? Boolean(getScenarios().tvrFailed) : false);
