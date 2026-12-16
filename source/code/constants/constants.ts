/**
 * CONSTANTS — THE CENTRAL REFERENCE
 * ----------------------------------
 * App-wide constant values that do NOT belong to a single view or controller
 * conf. The EDN base (`confs/`) owns every per-view/per-route value; this
 * module owns the handful of values that cross every module boundary:
 *
 *   - brand / site identity (re-exported so a component never re-imports the
 *     `site` conf just to print a title)
 *   - the theme storage key + mode names (the ONLY place the key string lives)
 *   - the Lenis scroll-engine tuning shared by the hydration-runtime script
 *     and any imperative caller
 *   - the `prefers-reduced-motion` media query, evaluated once per runtime
 *
 * Everything here is framework-agnostic and safe to import from SSR, the
 * runtime script, and client islands alike. Add a value here when — and only
 * when — more than one module needs it.
 */
import { site } from '@/configs/confs';

/* ---- brand / site identity (single source: confs/site.edn) ------------- */

export const SITE_NAME = site.name;
export const SITE_SHORT_NAME = site.shortName;
export const SITE_TITLE = site.title;
export const SITE_TAGLINE = site.tagline;
export const SITE_DESCRIPTION = site.description;
export const SITE_URL = site.url;
export const SITE_AUTHOR = site.author;
export const SITE_ORGANIZATION = site.organization;
export const SITE_VERSION = site.version;
export const SITE_KERNEL_ARCH = site.kernelArch;
export const SITE_COPYRIGHT = site.copyright;

/* ---- theme -----------------------------------------------------------------
 * The `logos_theme` key was previously hard-coded in two places (the inline
 * head script and useThemeStore). The DOM reads/writes this one constant, and
 * every other consumer imports from here, so the key can never drift.        */

export const THEME_STORAGE_KEY = 'logos_theme';
export type Theme = 'dark' | 'light';
export const DEFAULT_THEME: Theme = 'dark'; // SSR default committed before first paint
export const THEMES: readonly Theme[] = ['dark', 'light'] as const;

/* ---- Lenis momentum scroll engine -----------------------------------------
 * Tuning used by the hydration-runtime scroll script. `duration` collapses to
 * near-zero when the user prefers reduced motion; the multipliers are left at
 * their calibrated values so the glide feel is consistent across input.      */

export const SCROLL_EASE = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export const SCROLL = {
  /** Seconds of Lenis smoothing (near-0 when motion is reduced). */
  duration: 1.15,
  /** Wheel-dipper velocity multiplier. */
  wheelMultiplier: 0.95,
  /** Touch-momentum multiplier. */
  touchMultiplier: 1.25,
  /** Header offset (px) applied when gliding to an in-page anchor. */
  anchorOffset: -70,
  /** Glide duration (s) for in-page anchor navigation. */
  anchorDuration: 1.2,
} as const;

/* ---- reduced motion -------------------------------------------------------- */

/** Media query the whole app checks before enabling motion-heavy effects. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Evaluate the query at call-time (client only; SSR callers guard on `window`). */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;
}

// Re-export the type as well for convenience at call-sites.
export type { Theme as ThemeMode };