import { createSeedData } from './seed.js';
import { applySeedV2 } from './seedV2.js';

const fresh = () => applySeedV2(createSeedData());

const STORAGE_KEY = 'ndp_demo_v1';

let memoryStore = null;

function readFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.retailer) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeToStorage(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function getStore() {
  if (!memoryStore) {
    const saved = readFromStorage();
    memoryStore = saved ? applySeedV2(saved) : fresh();
    writeToStorage(memoryStore);
  }
  return memoryStore;
}

export function updateStore(updater) {
  const current = getStore();
  const next = typeof updater === 'function' ? updater(structuredClone(current)) : updater;
  memoryStore = next;
  writeToStorage(next);
  return next;
}

export function resetDemoData() {
  memoryStore = fresh();
  writeToStorage(memoryStore);
  return memoryStore;
}
