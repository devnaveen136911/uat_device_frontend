import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/vendor.mock.js';
import * as httpAdapter from '../adapters/http/vendor.http.js';

const adapter = isServiceMock('vendor') ? mockAdapter : httpAdapter;

export const getRetailerProfile = (...args) => adapter.getRetailerProfile(...args);
export const getDraft = (...args) => adapter.getDraft(...args);
export const saveDraft = (...args) => adapter.saveDraft(...args);
export const resetDraft = (...args) => adapter.resetDraft(...args);
export const submitApplication = (...args) => adapter.submitApplication(...args);
export const getApplicationStatus = (...args) => adapter.getApplicationStatus(...args);
export const resubmitApplication = (...args) => adapter.resubmitApplication(...args);
export const activateAccount = (...args) => adapter.activateAccount(...args);
export const sendAgreementOtp = (...args) => adapter.sendAgreementOtp(...args);
export const checkAgreement = (...args) => adapter.checkAgreement?.(...args) ?? Promise.resolve({ ok: true, data: { status: 'PENDING' } });
export const signAgreement = (...args) => adapter.signAgreement(...args);
