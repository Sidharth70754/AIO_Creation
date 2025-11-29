import type { AOI } from '@/types/aoi';

const AOI_STORAGE_KEY = 'aoi-map-assignment:aois';

export function loadAOIs(): AOI[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AOI_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AOI[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAOIs(aois: AOI[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AOI_STORAGE_KEY, JSON.stringify(aois));
  } catch {
    // ignore quota or serialization errors
  }
}


