import { persistentAtom } from '@nanostores/persistent';
import { useStore } from '@nanostores/react';

export type ThemeMode = 'dark' | 'light';
export type SeasonMode = 'winter' | 'spring' | 'summer' | 'autumn';

export const SEASON_ACCENTS: Record<SeasonMode, string> = {
  winter: '#2563eb',
  spring: '#10b981',
  summer: '#f59e0b',
  autumn: '#ea580c',
};

export const themeStore = persistentAtom<ThemeMode>('logos-theme', 'dark');
export const seasonStore = persistentAtom<SeasonMode>('ds-season', 'winter');
export const holidayStore = persistentAtom<string>('ds-holiday-mode', 'false');

export function applyTheme(mode: ThemeMode) {
  themeStore.set(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.classList.toggle('light', mode === 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }
}

export function applySeason(season: SeasonMode) {
  seasonStore.set(season);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-season', season);
    document.documentElement.style.setProperty('--ds-accent', SEASON_ACCENTS[season]);
  }
}

export function applyHoliday(enabled: boolean) {
  holidayStore.set(enabled ? 'true' : 'false');
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-holiday', enabled ? '1' : '0');
  }
}

export function useThemeStore() {
  const theme = useStore(themeStore);
  const season = useStore(seasonStore);
  const holiday = useStore(holidayStore) === 'true';
  return {
    theme,
    season,
    holiday,
    setTheme: applyTheme,
    toggleTheme: () => applyTheme(theme === 'dark' ? 'light' : 'dark'),
    setSeason: applySeason,
    setHoliday: applyHoliday,
    toggleHoliday: () => applyHoliday(!holiday),
  };
}
