import { defineStore } from '@/utils/store/defineStore';

export interface AudioStore {
  isAudioActive: boolean;
  /** Global master audio mute — silences all sound site-wide (synth, sfx, music). */
  isMuted: boolean;
  /** Dedicated lens into the music audio track (Chopin). */
  isMusicMuted: boolean;
  volume: number;
  bpm: number;
  toggleAudio: () => void;
  toggleGlobalMute: () => void;
  toggleMusicMute: () => void;
  setMuted: (muted: boolean) => void;
  setMusicMuted: (muted: boolean) => void;
  setVolume: (vol: number) => void;
  setBpm: (bpm: number) => void;
}

export const useAudioStore = defineStore<AudioStore>((set) => ({
  isAudioActive: false,
  isMuted: false,
  isMusicMuted: false,
  volume: 0.65,
  bpm: 66,
  toggleAudio: () =>
    set((state) => {
      const nextActive = !state.isAudioActive;
      return { isAudioActive: nextActive, isMuted: !nextActive };
    }),
  toggleGlobalMute: () => set((state) => ({ isMuted: !state.isMuted })),
  toggleMusicMute: () => set((state) => ({ isMusicMuted: !state.isMusicMuted })),
  setMuted: (isMuted) => set({ isMuted, isAudioActive: !isMuted }),
  setMusicMuted: (isMusicMuted) => set({ isMusicMuted }),
  setVolume: (volume) => set({ volume }),
  setBpm: (bpm) => set({ bpm }),
}));

export default useAudioStore;
