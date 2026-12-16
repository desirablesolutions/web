import { defineStore } from '@/utils/store/defineStore';
import { i18n } from '@/configs/confs';
import { isSupported } from '@/utils/i18n';
import type { DonorStar, TelemetryData } from '@/types/telemetry';

import { db } from '@/db/db';


export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY';

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1.0 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  JPY: { symbol: '¥', rate: 152.0 },
};

interface TelemetryStore {
  telemetry: TelemetryData;
  stars: DonorStar[];
  locale: string;
  currency: CurrencyCode;
  activeSection: string;
  celebrationTriggered: number;
  selectedStarId: string | null;
  addDonorStar: (name: string, message: string, amount: number) => void;
  setLocale: (locale: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setSelectedStarId: (id: string | null) => void;
  setActiveSection: (section: string) => void;
  triggerCelebration: () => void;
  updateTelemetry: (patch: Partial<TelemetryData>) => void;
  fetchLiveTelemetry: () => Promise<void>;
  formatAmount: (amountUsd: number) => string;
}

export const useTelemetryStore = defineStore<TelemetryStore>((set, get) => ({
  telemetry: db.telemetryCache.getCachedTelemetry(),
  stars: db.donorStars.getAllStars(),
  locale: i18n.default,
  currency: 'USD',
  activeSection: 'hero',
  celebrationTriggered: 0,
  selectedStarId: null,

  formatAmount: (amountUsd: number) => {
    const { currency } = get();
    const config = CURRENCY_RATES[currency] || CURRENCY_RATES.USD;
    const converted = Math.round(amountUsd * config.rate);
    return `${config.symbol}${converted.toLocaleString()}`;
  },

  setCurrency: (currency) => set({ currency }),
  setSelectedStarId: (selectedStarId) => set({ selectedStarId }),

  addDonorStar: (name, message, amount) => {
    const newStar = db.donorStars.addStar(name, message, amount);

    set((state) => {
      const updatedStars = db.donorStars.getAllStars();
      const updatedTelemetry = {
        ...state.telemetry,
        amountRaised: state.telemetry.amountRaised + amount,
        donorCount: state.telemetry.donorCount + 1,
      };
      db.telemetryCache.cacheTelemetry(updatedTelemetry);

      return {
        stars: updatedStars,
        telemetry: updatedTelemetry,
        celebrationTriggered: state.celebrationTriggered + 1,
        selectedStarId: newStar.id,
      };
    });
  },

  setLocale: (locale) => {
    if (!isSupported(locale)) return;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
      localStorage.setItem(i18n.storageKey, locale);
    }
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      try {
        const url = new URL(window.location.href);
        if (locale === i18n.default) {
          url.searchParams.delete('lang');
        } else {
          url.searchParams.set('lang', locale);
        }
        window.history.replaceState(null, '', url.toString());
      } catch {
        // Ignore non-standard history environments
      }
    }
    set({ locale });
  },
  setActiveSection: (activeSection) => set({ activeSection }),
  triggerCelebration: () => set((state) => ({ celebrationTriggered: state.celebrationTriggered + 1 })),
  updateTelemetry: (patch) =>
    set((state) => ({
      telemetry: { ...state.telemetry, ...patch },
    })),

  fetchLiveTelemetry: async () => {
    try {
      const res = await fetch('/api/telemetry.json');
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          set((state) => ({
            telemetry: {
              ...state.telemetry,
              amountRaised: json.data.amountRaised || state.telemetry.amountRaised,
              goalAmount: json.data.goalAmount || state.telemetry.goalAmount,
              donorCount: json.data.donorCount || state.telemetry.donorCount,
              daysRemaining: json.data.daysRemaining || state.telemetry.daysRemaining,
              lastUpdated: json.data.lastUpdated || state.telemetry.lastUpdated,
            },
          }));
        }
      }
    } catch {
      // Offline or network error resilience
    }
  },
}));
