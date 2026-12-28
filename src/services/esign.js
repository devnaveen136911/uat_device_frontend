import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/esign.mock.js';
import * as httpAdapter from '../adapters/http/esign.http.js';

const adapter = isServiceMock('esign') ? mockAdapter : httpAdapter;

export const getDocuments = (...args) => adapter.getDocuments?.(...args) ?? Promise.resolve({ ok: true, data: [] });
export const startEsign = (...args) => adapter.startEsign(...args);
export const verifyEsignOtp = (...args) => adapter.verifyEsignOtp(...args);
export const esignStatus = (...args) => adapter.esignStatus?.(...args) ?? Promise.resolve({ ok: true, data: { status: 'PENDING' } });
