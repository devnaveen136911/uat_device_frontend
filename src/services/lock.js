import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/lock.mock.js';
import * as httpAdapter from '../adapters/http/lock.http.js';

const adapter = isServiceMock('lock') ? mockAdapter : httpAdapter;

export const registerLock = (...args) => adapter.registerLock(...args);
export const checkLockStatus = (...args) => adapter.checkLockStatus(...args);
