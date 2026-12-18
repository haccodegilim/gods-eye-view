import { isMobilePerformanceDevice } from '../mobilePerformance.js';
export const SMART_LAYERS_STORAGE_KEY = 'gev:smart-layers:v1';

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Read the persisted Smart Layers switch. Absent, unknown or unreadable values
 * use the device default (off on mobile, on elsewhere). An explicit choice wins.
 *
 * @param {Pick<Storage, 'getItem'>|null} [storage]
 * @returns {boolean}
 */
export function readSmartLayersEnabled(storage = defaultStorage()) {
  const fallback = import.meta.env?.TERRAPULSE_HOSTED !== true && !isMobilePerformanceDevice();
  if (!storage || typeof storage.getItem !== 'function') return fallback;
  try {
    const saved = storage.getItem(SMART_LAYERS_STORAGE_KEY);
    if (saved === '0') return false;
    if (saved === '1') return true;
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Persist the Smart Layers switch (`'1'` or `'0'`). Storage failures are
 * swallowed so private browsing and locked storage never break the toggle.
 *
 * @param {boolean} enabled
 * @param {Pick<Storage, 'setItem'>|null} [storage]
 */
export function writeSmartLayersEnabled(enabled, storage = defaultStorage()) {
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    storage.setItem(SMART_LAYERS_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // storage unavailable
  }
}
