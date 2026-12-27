import { mockDelay } from './delay.js';
import { getStore } from './store.js';

export async function listProducts() {
  await mockDelay(200, 400);
  return { ok: true, data: getStore().products };
}

export async function getProduct(id) {
  await mockDelay(150, 300);
  const found = getStore().products.find((p) => p.id === id);
  if (!found) return { ok: false, code: 'PRODUCT_NOT_FOUND', message: 'Phone model not found.' };
  return { ok: true, data: found };
}

export async function listSchemes() {
  await mockDelay(150, 300);
  return { ok: true, data: getStore().schemes };
}
