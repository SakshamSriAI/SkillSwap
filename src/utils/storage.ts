import { createDemoData, STORAGE_VERSION } from '../data/demoData';
import type { PersistedAppData } from '../types';

export const STORAGE_KEY = 'skillswap_app_state';

function isValidPersistedData(candidate: unknown): candidate is PersistedAppData {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }

  const data = candidate as Partial<PersistedAppData>;

  return (
    data.version === STORAGE_VERSION &&
    typeof data.currentMemberId === 'string' &&
    Array.isArray(data.members) &&
    data.members.length > 0 &&
    Array.isArray(data.offers) &&
    Array.isArray(data.slots) &&
    Array.isArray(data.bookings) &&
    Array.isArray(data.transactions) &&
    Array.isArray(data.reviews) &&
    data.members.some((m) => m && typeof m.id === 'string' && m.id === data.currentMemberId)
  );
}

/**
 * Loads persisted state from LocalStorage.
 * Seeds initial demo data only if no valid data exists yet,
 * and safely recovers from corrupted JSON or schema mismatches.
 */
export function loadAppState(): PersistedAppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createDemoData();
      saveAppState(seeded);
      return seeded;
    }

    const parsed: unknown = JSON.parse(raw);
    if (isValidPersistedData(parsed)) {
      return parsed;
    }

    // Corrupted or outdated schema: re-seed cleanly
    const reseeded = createDemoData();
    saveAppState(reseeded);
    return reseeded;
  } catch {
    const fallback = createDemoData();
    saveAppState(fallback);
    return fallback;
  }
}

export function saveAppState(data: PersistedAppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to persist SkillSwap state to LocalStorage:', error);
  }
}

export function resetAppState(): PersistedAppData {
  const fresh = createDemoData();
  saveAppState(fresh);
  return fresh;
}
