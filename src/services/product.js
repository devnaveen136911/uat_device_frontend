import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/product.mock.js';
import * as httpAdapter from '../adapters/http/product.http.js';

const adapter = isServiceMock('product') ? mockAdapter : httpAdapter;

export const listProducts = (...args) => adapter.listProducts(...args);
export const getProduct = (...args) => adapter.getProduct(...args);
export const listSchemes = (...args) => adapter.listSchemes(...args);
