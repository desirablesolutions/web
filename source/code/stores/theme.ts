import { persistentAtom } from '@nanostores/persistent';
import { useStore } from '@nanostores/react';

export type ThemeMode = 'dark' | 'light';

export const themeStore = persistentAtom<ThemeMode>('logos-theme', 'dark');
export const holidayStore = persistentAtom<string>('ds-holiday-mode', 'false');

export function applyTheme(mode: ThemeMode) {
  themeStore.set(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.classList.toggle('light', mode === 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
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
  const holiday = useStore(holidayStore) === 'true';
  return {
    theme,
    holiday,
    setTheme: applyTheme,
    toggleTheme: () => applyTheme(theme === 'dark' ? 'light' : 'dark'),
    setHoliday: applyHoliday,
    toggleHoliday: () => applyHoliday(!holiday),
  };
}
