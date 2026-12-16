import { defineStore } from '@/utils/store/defineStore';

export const HOLIDAY_STORAGE_KEY = 'logos_holiday_mode';

interface HolidayStore {
  holiday: boolean;
  hydrateHoliday: () => void;
  setHoliday: (enabled: boolean) => void;
  toggleHoliday: () => void;
}

const readAppliedHoliday = (): boolean => {
  if (typeof document === 'undefined') return false;
  if (document.documentElement.getAttribute('data-holiday') === 'true') return true;
  try {
    return localStorage.getItem(HOLIDAY_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

const applyHolidayToDOM = (enabled: boolean) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (enabled) {
    root.setAttribute('data-holiday', 'true');
  } else {
    root.removeAttribute('data-holiday');
  }
  try {
    localStorage.setItem(HOLIDAY_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {}
};

export const useHolidayStore = defineStore<HolidayStore>((set, get) => ({
  holiday: false,

  hydrateHoliday: () => {
    const applied = readAppliedHoliday();
    applyHolidayToDOM(applied);
    if (applied !== get().holiday) {
      set({ holiday: applied });
    }
  },

  setHoliday: (enabled) => {
    applyHolidayToDOM(enabled);
    set({ holiday: enabled });
  },

  toggleHoliday: () => {
    const next = !get().holiday;
    applyHolidayToDOM(next);
    set({ holiday: next });
  },
}));
