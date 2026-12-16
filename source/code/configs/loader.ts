/**
 * CONFIG LOADER — INITIALIZES DIRECTLY FROM GENERATED `confs/app.edn`
 * -------------------------------------------------------------------
 * Leaf module (zero circular imports). Reads the single generated `app.edn`
 * bundle (with `:meta` generation hash & timestamp) and exposes `loader`,
 * `appMeta`, `loadModule`, and `loadEdn` for both `confs.ts` and `configs.ts`.
 */
import appEdnRaw from '@/confs/app.edn?raw';
import {
  createBundleLoader,
  type AppBundleMeta,
  type Loader,
  type ModuleFiles,
} from '@/configs/core';
import type { Schema } from '@/vendors/validation';

const bundle = createBundleLoader(appEdnRaw);

/** Generation metadata embedded in `confs/app.edn` (`:meta`). */
export const appMeta: AppBundleMeta = bundle.meta;

/** Single ref-resolving EDN loader initialized from `confs/app.edn`. */
export const loader: Loader = bundle.loader;

/** Load one EDN module by name (memoized, `#[var:...]` / `#[mod:...]` refs resolved). */
export function loadModule<T = unknown>(name: string, schema?: Schema<T>): T {
  return loader.load<T>(name, schema);
}

/** Back-compat alias over the unified loader (basenames like 'faq'). */
export const loadEdn = loadModule;

/** Every declared module name, e.g. ['about', 'assets', ...]. */
export const moduleNames: string[] = loader.names;

/** The shared variable module every other module may reference. */
export const variables: Record<string, unknown> = loader.load('variables');

/** One i18n dictionary by locale code (e.g. 'en'). */
export function dictionary(locale: string): Record<string, unknown> {
  return (loader.load<Record<string, Record<string, unknown>>>('languages') ?? {})[locale] ?? {};
}

export {
  parseEdn,
  stringifyEdn,
  camelOnly,
  EnumSymbol,
  isEnumSymbol,
  ModuleRefError,
} from '@/configs/core';
export type { AppBundleMeta, Loader, ModuleFiles, Schema };
export default loadModule;
