import { mockDelay } from './delay.js';
import { getStore } from './store.js';

export async function getRetailerProfile() {
  await mockDelay(150, 300);
  return { ok: true, data: getStore().retailer };
}

export async function submitApplication(payload) {
  await mockDelay(600, 900);
  return { ok: true, data: { applicationId: `APP-${Date.now().toString().slice(-6)}`, status: 'PENDING_REVIEW', payload } };
}
