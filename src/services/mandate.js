import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/mandate.mock.js';
import * as httpAdapter from '../adapters/http/mandate.http.js';

const adapter = isServiceMock('mandate') ? mockAdapter : httpAdapter;

export const initiateMandate = (...args) => adapter.initiateMandate(...args);
export const checkMandateStatus = (...args) => adapter.checkMandateStatus(...args);
