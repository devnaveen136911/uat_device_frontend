import { isMockMode } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/loan.mock.js';
import * as httpAdapter from '../adapters/http/loan.http.js';

const adapter = isMockMode ? mockAdapter : httpAdapter;

export const createLoanFile = (...args) => adapter.createLoanFile(...args);
export const verifyImei = (...args) => adapter.verifyImei(...args);
