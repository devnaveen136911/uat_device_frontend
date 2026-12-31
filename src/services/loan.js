import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/loan.mock.js';
import * as httpAdapter from '../adapters/http/loan.http.js';
import { getScenarios } from '../adapters/mock/scenarios.js';

const mock = isServiceMock('loan');
const adapter = mock ? mockAdapter : httpAdapter;

export const isLoanMock = mock;
export const createLoanFile = (...args) => adapter.createLoanFile(...args);
export const saveLoanStep = (...args) => adapter.saveLoanStep(...args);
export const getLoanFile = (...args) => adapter.getLoanFile(...args);
export const getHealth = (...args) => adapter.getHealth(...args);
export const verifyCustomerPan = (...args) => adapter.verifyCustomerPan(...args);
export const startCustomerDigilocker = (...args) => adapter.startCustomerDigilocker(...args);
export const checkCustomerDigilocker = (...args) => adapter.checkCustomerDigilocker(...args);
export const sendCustomerAadhaarOtp = (...args) => adapter.sendCustomerAadhaarOtp(...args);
export const verifyCustomerAadhaarOtp = (...args) => adapter.verifyCustomerAadhaarOtp(...args);
export const verifyImei = (...args) => adapter.verifyImei(...args);
export const uploadPhoto = (...args) => adapter.uploadPhoto(...args);
export const submitFile = (...args) => adapter.submitFile(...args);
export const getTvrStatus = (...args) => adapter.getTvrStatus(...args);
export const cancelLoanFile = (...args) => adapter.cancelLoanFile(...args);
export const completePayout = (...args) =>
  mock
    ? mockAdapter.completePayout(...args)
    : Promise.resolve({
        ok: false,
        code: 'STEP_NOT_ALLOWED',
        message: 'Payout is processed by Namra HO. Refresh the file status to see the UTR.',
      });
export const isTvrFailSimulated = () => (mock ? Boolean(getScenarios().tvrFailed) : false);
