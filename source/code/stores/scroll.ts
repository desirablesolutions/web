import { defineStore } from '@/utils/store/defineStore';
import type { ScrollState } from '@/types/telemetry';

interface ScrollStore extends ScrollState {
  setScrollState: (patch: Partial<ScrollState>) => void;
  setFrictionLock: (lock: boolean) => void;
}

export const useScrollStore = defineStore<ScrollStore>((set) => ({
  scrollY: 0,
  scrollVelocity: 0,
  scrollProgress: 0,
  isScrolling: false,
  direction: 0,
  frictionLock: false,
  setScrollState: (patch) => set((state) => ({ ...state, ...patch })),
  setFrictionLock: (lock) => set({ frictionLock: lock }),
}));
