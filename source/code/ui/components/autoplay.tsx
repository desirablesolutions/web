import React, { useEffect, useRef } from 'react';
import { audio as audioConf } from '@/configs/confs';
import { fadeTo } from '@/utils/audio';
import { Audio } from '@/services/Audio';

export interface AutoPlayAudioProps {
  /** Audio file URL. */
  src: string;
  /** Silence the track locally without tearing it down (per-track toggle). */
  muted?: boolean;
  loop?: boolean;
  /** Optional wrapper className; the observed element wraps `children`. */
  className?: string;
  children?: React.ReactNode;
}

/**
 * Fades in and autoplays `src` while the wrapped element is within
 * `rootMarginPx` of the viewport; fades out and pauses once it leaves.
 * If the browser blocks autoplay it starts on the first user interaction.
 * Fade timings, offset and volume come from confs/audio.toml.
 *
 * The element registers itself with the Audio so the navbar master
 * mute silences it too; effective silence = local `muted` prop OR master mute.
 */
export const AutoPlayAudio: React.FC<AutoPlayAudioProps> = ({ src, muted = false, loop = false, className, children }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const inViewRef = useRef(false);
  const mutedRef = useRef(muted);
  const masterMutedRef = useRef(false);
  const musicMutedRef = useRef(false);
  const cancelFade = useRef<() => void>(() => {});
  const { fadeInMs, fadeOutMs, volume, unlockEvents } = audioConf.autoplay;

  const isSilenced = () => mutedRef.current || masterMutedRef.current || musicMutedRef.current;

  const play = async () => {
    const a = audioRef.current;
    if (!a || !inViewRef.current || isSilenced()) return;
    await a.play();
    cancelFade.current();
    cancelFade.current = fadeTo(a, volume, fadeInMs);
  };

  const stop = (ms = fadeOutMs) => {
    const a = audioRef.current;
    if (!a) return;
    cancelFade.current();
    cancelFade.current = fadeTo(a, 0, ms, () => a.pause());
  };

  const sync = () => {
    if (isSilenced() || !inViewRef.current) stop();
    else play().catch(() => {});
  };

  useEffect(() => {
    mutedRef.current = muted;
    sync();
  }, [muted]);

  useEffect(() => {
    const a = new window.Audio(src);
    a.preload = 'none';
    a.loop = loop;
    a.volume = 0;
    audioRef.current = a;

    // Join the unified Audio controller: master mute & music mute both silence this track.
    const controller = Audio.getInstance();
    controller.registerTrack(a);
    const unsubMute = controller.onMuteChange((m: boolean) => {
      masterMutedRef.current = m;
      sync();
    });
    const unsubMusicMute = controller.onMusicMuteChange((m: boolean) => {
      musicMutedRef.current = m;
      sync();
    });

    const unlock = () => {
      unlockEvents.forEach((e) => window.removeEventListener(e, unlock));
      play().catch(() => {});
    };
    const arm = () => unlockEvents.forEach((e) => window.addEventListener(e, unlock, { once: true }));

    // Strictly bounded to the wrapped widget viewport (rootMargin: '0px', threshold: 0.05)
    // so music never leaks outside the video frame widget bounds.
    const host = hostRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = !!entry?.isIntersecting;
        if (inViewRef.current) play().catch(arm);
        else stop();
      },
      { rootMargin: '0px', threshold: 0.05 },
    );
    if (host) observer.observe(host);

    return () => {
      observer.disconnect();
      unlockEvents.forEach((e) => window.removeEventListener(e, unlock));
      controller.unregisterTrack(a);
      unsubMute();
      unsubMusicMute();
      cancelFade.current();
      a.pause();
      a.removeAttribute('src');
      a.load();
      audioRef.current = null;
    };
  }, [src, loop]);

  return (
    <div ref={hostRef} className={className}>
      {children}
    </div>
  );
};

export default AutoPlayAudio;
