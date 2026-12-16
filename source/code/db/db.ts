/**
 * DB — SINGLE PROXY MODULE
 * --------------------------------
 * All local-storage persistence lives here. The three sub-repos are
 * re-exported as named members of the `db` proxy object so callers import
 * from one place:
 *
 *   import { db } from '@/db/db';
 *   db.donorStars.getAllStars();
 *   db.telemetryCache.cacheTelemetry(data);
 *   db.storage.getItem('key', fallback);
 *
 * Nothing else in the app reads `localStorage` directly.
 */
import type { DonorStar } from '@/types/telemetry';
import type { TelemetryData } from '@/types/telemetry';
import { INITIAL_TELEMETRY } from '@/utils/data';
import { loadEdn } from '@/configs/configs';

/* ---- storage key constants ------------------------------------------------ */

const DONOR_STARS_STORAGE_KEY = 'logos_donor_stars_v2';
const TELEMETRY_CACHE_KEY = 'logos_telemetry_cache_v2';

/* ---- generic storage repo -------------------------------------------------- */

class StorageRepo {
  public static getItem<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn(`[StorageRepo] Failed to read key: ${key}`, e);
      return fallback;
    }
  }

  public static setItem<T>(key: string, value: T): boolean {
    if (typeof window === 'undefined') return false;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn(`[StorageRepo] Failed to write key: ${key}`, e);
      return false;
    }
  }

  public static removeItem(key: string): boolean {
    if (typeof window === 'undefined') return false;
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
}

/* ---- donor stars ----------------------------------------------------------- */

export const SEED_DONOR_STARS: DonorStar[] = loadEdn<DonorStar[]>('donor-stars');

class DonorStars {
  public static getAllStars(): DonorStar[] {
    const stars = StorageRepo.getItem<DonorStar[]>(DONOR_STARS_STORAGE_KEY, SEED_DONOR_STARS);
    return Array.isArray(stars) && stars.length > 0 ? stars : SEED_DONOR_STARS;
  }

  public static addStar(name: string, message: string, amount: number): DonorStar {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 0.3 + Math.random() * 0.45;

    const newStar: DonorStar = {
      id: `star-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim() || 'Anonymous Beacon',
      message: message.trim() || 'For the architect.',
      amount: Math.max(1, amount),
      timestamp: 'Just now',
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      hue: Math.floor(Math.random() * 360),
      size: 2.0 + Math.min(amount / 200, 2.5),
    };

    const current = this.getAllStars();
    const updated = [newStar, ...current];
    StorageRepo.setItem(DONOR_STARS_STORAGE_KEY, updated);
    return newStar;
  }

  public static getStarById(id: string): DonorStar | undefined {
    return this.getAllStars().find((s) => s.id === id);
  }

  public static searchStars(query: string, tier?: 'all' | 'nova' | 'supernova' | 'pillar'): DonorStar[] {
    const q = query.toLowerCase().trim();
    return this.getAllStars().filter((s) => {
      const matchText = !q || s.name.toLowerCase().includes(q) || (s.message && s.message.toLowerCase().includes(q));
      if (!matchText) return false;
      if (tier === 'pillar') return s.amount >= 500;
      if (tier === 'supernova') return s.amount >= 100 && s.amount < 500;
      if (tier === 'nova') return s.amount >= 25 && s.amount < 100;
      return true;
    });
  }
}

/* ---- telemetry cache -------------------------------------------------------- */

class TelemetryCache {
  public static getCachedTelemetry(): TelemetryData {
    return StorageRepo.getItem<TelemetryData>(TELEMETRY_CACHE_KEY, INITIAL_TELEMETRY);
  }

  public static cacheTelemetry(telemetry: TelemetryData): void {
    StorageRepo.setItem(TELEMETRY_CACHE_KEY, telemetry);
  }
}

/* ---- proxy object ------------------------------------------------------------ */

export const db = {
  storage: StorageRepo,
  donorStars: DonorStars,
  telemetryCache: TelemetryCache,
} as const;