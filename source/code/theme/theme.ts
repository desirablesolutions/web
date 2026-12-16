/**
 * THEME SUBSYSTEM — Catalog + manipulation API.
 * -------------------------------------------------
 * Loads the enummed theme catalog from `confs/theme.edn` via the unified
 * configs loader, types it, and exposes:
 *
 *   - the typed `ThemeCatalog` (variants with palettes, storage key, DOM attr)
 *   - convenience helpers: `themeNames()`, `getVariant(id)`, `defaultTheme`
 *
 * Adding a new variant (e.g. Christmas) = adding one `:variant` map to
 * `confs/theme.edn` — no TypeScript change required.
 */
import { loadModule } from '@/configs/configs';

/* ---- types (derived from the EDN catalog shape) -------------------------- */

export interface ThemePalette {
  primary: string;
  secondary: string;
  accent: string;
  highlight: string;
  celebration: string[];
  flares: string[];
}

export interface ThemeVariant {
  id: string;
  label: string;
  class: string;
  palette: ThemePalette;
  ambient: string;
  description: string;
}

export interface ThemeCatalog {
  default: string;
  storageKey: string;
  domAttr: string;
  variants: ThemeVariant[];
}

/* ---- raw loader types ----------------------------------------------------- */

interface RawVariant {
  id: unknown;
  label: string;
  class: string;
  palette: ThemePalette;
  ambient: string;
  description: string;
}

interface RawThemeModule {
  default: unknown;
  storageKey?: string;
  'storage-key'?: string;
  domAttr?: string;
  'dom-attr'?: string;
  variants: RawVariant[];
}

/* ---- #sym unwrapping -------------------------------------------------------- */

/** Unwrap an `#sym` / `#enum` tagged-literal (possibly array-wrapped) to a plain string id. */
function symId(v: unknown): string {
  let val: unknown = v;
  // The EDN loader wraps #sym in a single-element array: [#sym dark] -> [{tag:'sym',value:'dark'}]
  if (Array.isArray(val) && val.length !== 0) {
    val = val[0];
  }
  if (val !== null && typeof val === 'object' && 'tag' in (val as object) && 'value' in (val as object)) {
    val = (val as { value: unknown }).value;
  }
  return String(val);
}

/* ---- load + coerce ---------------------------------------------------------- */

const raw = loadModule<RawThemeModule>('theme');

const coerceVariant = (v: RawVariant): ThemeVariant => ({
  id: symId(v.id),
  label: v.label,
  class: v.class,
  palette: v.palette,
  ambient: v.ambient,
  description: v.description,
});

export const themeCatalog: ThemeCatalog = {
  default: symId(raw.default),
  storageKey: (raw.storageKey ?? raw['storage-key'] ?? 'logos_theme'),
  domAttr: (raw.domAttr ?? raw['dom-attr'] ?? 'data-theme'),
  variants: raw.variants.map(coerceVariant),
};

/* ---- convenience helpers ------------------------------------------------------ */

/** All variant ids as a runtime array (dynamic since the EDN catalog may grow). */
export function themeNames(): string[] {
  return themeCatalog.variants.map((v) => v.id);
}

/** Look up a single variant by its enum id. */
export function getVariant(id: string): ThemeVariant | undefined {
  return themeCatalog.variants.find((v) => v.id === id);
}

/** The SSR default theme id (committed to `<html>` before first paint). */
export const defaultTheme: string = themeCatalog.default;