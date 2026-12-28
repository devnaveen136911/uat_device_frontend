import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/auth.mock.js';
import * as httpAdapter from '../adapters/http/auth.http.js';

const mock = isServiceMock('auth');
const adapter = mock ? mockAdapter : httpAdapter;

export const DEMO_OTP = mock ? mockAdapter.DEMO_OTP : null;
export const getSession = (...args) => adapter.getSession(...args);
export const loginWithPassword = (...args) => adapter.loginWithPassword(...args);
export const loginWithMpin = (...args) => adapter.loginWithMpin(...args);
export const sendOtp = (...args) => adapter.sendOtp(...args);
export const verifyOtp = (...args) => adapter.verifyOtp(...args);
export const logout = (...args) => adapter.logout(...args);
export const resetPassword = (...args) => adapter.resetPassword(...args);
