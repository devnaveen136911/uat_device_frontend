import { isMockMode } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/vendor.mock.js';
import * as httpAdapter from '../adapters/http/vendor.http.js';

const adapter = isMockMode ? mockAdapter : httpAdapter;

export const getRetailerProfile = (...args) => adapter.getRetailerProfile(...args);
export const submitApplication = (...args) => adapter.submitApplication(...args);
