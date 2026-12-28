import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/credit.mock.js';
import * as httpAdapter from '../adapters/http/credit.http.js';
import { getScenarios } from '../adapters/mock/scenarios.js';

const mock = isServiceMock('credit');
const adapter = mock ? mockAdapter : httpAdapter;

export const pullCreditScore = (...args) => adapter.pullCreditScore(...args);
export const bandForScore = mockAdapter.bandForScore;
export const limitForScore = mockAdapter.limitForScore;
export const isSlowSimulated = () => {
  if (!mock) return false;
  const s = getScenarios();
  return Boolean(s.vendorSlow || s.crifTimeoutToCibil);
};
export const isCrifFallbackSimulated = isSlowSimulated;
