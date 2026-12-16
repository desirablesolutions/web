import { loadModule } from '@/configs/configs';
import type { DeepPartial } from '@/types/confs';

export type Dictionary = Record<string, unknown>;

/** Every locale overlay in confs/languages.edn, keyed by locale code. */
export const dictionaries: Record<string, Dictionary> = loadModule('languages');

/** Whether a locale has a dictionary (the base locale may be an empty overlay). */
export const isSupported = (code: string) => code in dictionaries;

const isPlain = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Deep-merge a partial translation overlay onto a base conf (arrays replace). */
export function overlay<T>(base: T, patch: unknown): T {
  if (!isPlain(base) || !isPlain(patch)) return (patch ?? base) as T;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(patch)) out[key] = overlay(out[key], patch[key]);
  return out as T;
}

/** Localise one conf namespace for a locale; falls back to the base copy. */
export function localize<T>(namespace: string, base: T, locale: string): T {
  return overlay(base, (dictionaries[locale] as DeepPartial<Record<string, unknown>> | undefined)?.[namespace]);
}
