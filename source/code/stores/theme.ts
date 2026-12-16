import { defineStore } from '@/utils/store/defineStore';
import { DEFAULT_THEME, THEME_STORAGE_KEY, type ThemeMode } from '@/constants/constants';

export type { ThemeMode };

interface ThemeStore {
  theme: ThemeMode;
  hydrateTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const readAppliedTheme = (): ThemeMode => {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' ? 'light' : DEFAULT_THEME;
};

const applyThemeToDOM = (theme: ThemeMode) => {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    root.setAttribute('data-theme', theme);

    if (document.body) {
      document.body.classList.remove('dark', 'light');
      document.body.classList.add(theme);
      document.body.setAttribute('data-theme', theme);
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
  }
};

export const useThemeStore = defineStore<ThemeStore>((set, get) => ({
  theme: 'dark',

  hydrateTheme: () => {
    const applied = readAppliedTheme();
    if (applied !== get().theme) {
      set({ theme: applied });
    }
  },

  setTheme: (theme) => {
    applyThemeToDOM(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDOM(nextTheme);
    set({ theme: nextTheme });
  },
}));
