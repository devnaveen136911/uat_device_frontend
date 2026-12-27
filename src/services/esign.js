import { isMockMode } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/esign.mock.js';
import * as httpAdapter from '../adapters/http/esign.http.js';

const adapter = isMockMode ? mockAdapter : httpAdapter;

export const startEsign = (...args) => adapter.startEsign(...args);
export const verifyEsignOtp = (...args) => adapter.verifyEsignOtp(...args);
