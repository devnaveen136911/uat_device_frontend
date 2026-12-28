import { httpRequest } from './client.js';

export const listProducts = (query) => httpRequest('/products', { method: 'GET', query });
export const getProduct = (id) => httpRequest(`/products/${encodeURIComponent(id)}`, { method: 'GET' });
export const listSchemes = (productId) =>
  httpRequest('/schemes', {
    method: 'GET',
    query: productId ? { productId } : undefined,
  });
