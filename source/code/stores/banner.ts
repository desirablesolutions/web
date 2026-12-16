import { atom } from 'nanostores';
import { persistentAtom } from '@nanostores/persistent';
import { useStore } from '@nanostores/react';

/** localStorage key — also read by the inline pre-paint script in layout.astro. */
export const BANNER_STORAGE_KEY = 'logos_banner_dismissed';

/**
 * Persisted dismissal flag (nanostores). The site is multi-page, so every route
 * change is a full load: persisting to localStorage is what keeps the banner
 * closed between routes.
 */
export const $bannerDismissed = persistentAtom<'true' | 'false'>(BANNER_STORAGE_KEY, 'false');

/** Transient closing animation flag (not persisted). */
export const $bannerClosing = atom<boolean>(false);

export const dismissBanner = (): void => {
  $bannerClosing.set(true);
  setTimeout(() => {
    $bannerDismissed.set('true');
    $bannerClosing.set(false);
  }, 280);
};

/** Kept for API compatibility; no longer force-resets a dismissed banner. */
export const initBanner = (): void => {
  $bannerClosing.set(false);
};

/** Reopen the banner (e.g. from a settings control). */
export const restoreBanner = (): void => {
  $bannerDismissed.set('false');
};

/** React hook preserving the previous `useBannerStore()` shape. */
export const useBannerStore = () => {
  const dismissed = useStore($bannerDismissed);
  const isBannerClosing = useStore($bannerClosing);
  return {
    isBannerVisible: dismissed !== 'true',
    isBannerClosing,
    dismissBanner,
    initBanner,
    restoreBanner,
  };
};
