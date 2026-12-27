import { isMockMode } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/credit.mock.js';
import * as httpAdapter from '../adapters/http/credit.http.js';

const adapter = isMockMode ? mockAdapter : httpAdapter;

export const pullCreditScore = (...args) => adapter.pullCreditScore(...args);
