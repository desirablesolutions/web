import { Audio } from '@/services/Audio';
import { useAudioStore } from '@/stores/audio';

/**
 * Hook providing cute, spacey, futuristic audio feedback interactions.
 * Routes directly to Audio — the single mute authority across LOGOS-OS.
 */
export const useAudioFeedback = () => {
  const { isAudioActive, isMuted, isMusicMuted } = useAudioStore();

  const playGlassClick = () => {
    Audio.getInstance().playGlassClick();
  };

  const playCelebration = () => {
    Audio.getInstance().playCelebrationChime();
  };

  const playHover = () => {
    Audio.getInstance().playHoverChime();
  };

  const playTick = () => {
    Audio.getInstance().playTick();
  };

  const playChirp = () => {
    Audio.getInstance().playChirp();
  };

  const playWarp = () => {
    Audio.getInstance().playWarp();
  };

  const playToggle = (state: boolean) => {
    Audio.getInstance().playToggle(state);
  };

  return {
    playGlassClick,
    playCelebration,
    playHover,
    playTick,
    playChirp,
    playWarp,
    playToggle,
    isAudioActive,
    isMuted,
    isMusicMuted,
  };
};

export default useAudioFeedback;
