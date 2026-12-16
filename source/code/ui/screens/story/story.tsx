import React, { useEffect, useRef } from 'react';
import type { StoryConf } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import {
  STORY_CHAPTERS,
  STORY_DURATION,
  STORY_ENERGY,
  type StoryChapter,
} from '@/utils/story';
import { Volume2, VolumeX } from 'lucide-react';
import { AutoPlayAudio } from '@/ui/components/autoplay';
import { useAudioStore } from '@/stores/audio';
import { Audio } from '@/services/Audio';
import {
  PerlinNoise,
  FUZZ_WIDTH,
  FUZZ_HEIGHT,
  clamp01,
  smooth,
  energyAt,
  visibilityAt,
  calculateFrameIndex,
  calculateTypewriter,
} from '@/utils/story';

export interface StorySectionProps {
  content?: StoryConf;
  chapters?: StoryChapter[];
}

export const StorySection: React.FC<StorySectionProps> = ({
  content: contentProp,
  chapters = STORY_CHAPTERS,
}) => {
  const storyConf = useConf('story');
  const content = contentProp ?? storyConf;
  const containerRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const fuzzRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const actRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const narrRef = useRef<HTMLParagraphElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const { isMuted, isMusicMuted } = useAudioStore();
  const musicActive = !isMuted && !isMusicMuted;

  // ── Preload stills ──
  useEffect(() => {
    for (let i = 1; i <= content.section.totalFrames; i++) {
      const img = new Image();
      img.src = `${content.section.frameDir}/frame_${String(i).padStart(3, '0')}.jpg`;
    }
  }, [content.section.frameDir, content.section.totalFrames]);

  // ── Single imperative render loop: scroll -> clock t -> everything ──
  useEffect(() => {
    const perlin = new PerlinNoise(1337);
    const fuzz = fuzzRef.current!;
    const fctx = fuzz.getContext('2d')!;
    fuzz.width = FUZZ_WIDTH;
    fuzz.height = FUZZ_HEIGHT;
    const imgData = fctx.createImageData(FUZZ_WIDTH, FUZZ_HEIGHT);

    let raf = 0;
    let smoothT = -1;
    let shownFrame = -1;
    let lastChapter = -1;

    const frameUrl = (n: number) =>
      `${content.section.frameDir}/frame_${String(n).padStart(3, '0')}.jpg`;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || document.documentElement.clientHeight || 800;
      const scrollable = el.offsetHeight - viewportH;
      if (scrollable <= 0) return;
      const target = clamp01(-rect.top / scrollable) * STORY_DURATION;
      if (smoothT < 0) smoothT = target;
      // Critically-damped-ish follow: same curve in both directions => symmetric reverse
      smoothT += (target - smoothT) * 0.14;
      if (Math.abs(target - smoothT) < 0.002) smoothT = target;
      const t = smoothT;

      const inView = rect.top < viewportH && rect.bottom > 0;

      // ── Active shot ──
      const idx = chapters.findIndex((c) => t >= c.start && t <= c.end);
      const ch = idx >= 0 ? chapters[idx] : null;
      const vis = ch ? visibilityAt(t, ch) : 0;
      const energy = energyAt(t, STORY_ENERGY);

      // Frame
      const img = imgRef.current;
      if (img) {
        if (ch) {
          const f = calculateFrameIndex(t, ch.start, ch.end, ch.frameStart, ch.frameEnd);
          if (f !== shownFrame) {
            shownFrame = f;
            img.src = frameUrl(f);
          }
          // slow push-in for a filmic drift
          const span = Math.max(0.001, ch.end - ch.start);
          const k = (t - ch.start) / span;
          img.style.transform = `scale(${1.04 + k * 0.06})`;
        }
        img.style.opacity = String(vis * 0.92);
      }

      // Text (typewriter, pure function of t so it un-types on reverse)
      if (ch && idx !== lastChapter) {
        lastChapter = idx;
        if (actRef.current) actRef.current.textContent = ch.act;
        if (textRef.current) textRef.current.style.setProperty('--accent', ch.accent);
      }
      if (ch) {
        const { q, n, typed, total } = calculateTypewriter(
          t,
          ch.start,
          ch.end,
          ch.quote.length,
          ch.narrative.length,
        );
        if (quoteRef.current) quoteRef.current.textContent = ch.quote.slice(0, q);
        if (narrRef.current) narrRef.current.textContent = ch.narrative.slice(0, n);
        if (caretRef.current) {
          caretRef.current.style.opacity =
            typed > 0 && typed < total ? '1' : String(0.5 + 0.5 * Math.sin(now / 280));
        }
        if (actRef.current) actRef.current.style.opacity = String(0.55 * smooth((t - ch.start - 0.6) / 1.2));
      }
      if (textRef.current) textRef.current.style.opacity = String(vis);

      // ── Perlin fuzz: brightest in black gaps, swells with the music ──
      const fuzzAmt = clamp01((1 - vis) * (0.22 + energy * 1.1) + 0.05);
      fuzz.style.opacity = String(Math.min(1, fuzzAmt * (ch ? 0.8 : 1)));
      if (fuzzAmt > 0.01 && inView) {
        const z = now * 0.0006 + t * 0.35;
        const d = imgData.data;
        const scale = 0.055 + energy * 0.05;
        for (let y = 0; y < FUZZ_HEIGHT; y++) {
          for (let x = 0; x < FUZZ_WIDTH; x++) {
            const nz = perlin.noise(x * scale + z * 6, y * scale * 1.6 + z * 3);
            const grain = Math.random();
            const v = Math.max(0, Math.min(255, 128 + nz * 190) * 0.55 * grain + nz * 20);
            const o = (y * FUZZ_WIDTH + x) * 4;
            d[o] = v * 0.9;
            d[o + 1] = v * 0.95;
            d[o + 2] = v;
            d[o + 3] = 255;
          }
        }
        fctx.putImageData(imgData, 0, 0);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chapters, content.section.frameDir]);

  const firstAccent = chapters[0]?.accent ?? '#38bdf8';

  return (
    <section
      id={content.section.id}
      ref={containerRef}
      className="relative w-full z-20"
      style={{ height: `${content.section.scrollVh}vh` }}
      aria-label={content.section.ariaLabel}
    >
      {/* Fades in on entering view (+offset from confs/audio.toml), fades out on leaving */}
      <AutoPlayAudio src={content.section.audio} muted={!musicActive} className="absolute inset-0 pointer-events-none" />

      <div className="sticky top-0 w-full h-screen h-[100vh] h-[100dvh] min-h-screen min-h-[100dvh] overflow-hidden bg-black">
        {/* Stills */}
        <img
          ref={imgRef}
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none will-change-transform"
          style={{ opacity: 0 }}
        />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.1)_0%,rgba(0,0,0,0.65)_75%,rgba(0,0,0,0.95)_100%)]" />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/90 via-black/20 to-black/50" />

        {/* Perlin fuzz between shots */}
        <canvas
          ref={fuzzRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen"
          style={{ imageRendering: 'pixelated', opacity: 1 }}
        />

        {/* Typewriter narration */}
        <div
          ref={textRef}
          className="absolute inset-x-0 bottom-0 px-6 sm:px-12 pb-[12svh] sm:pb-[14svh] max-w-4xl mx-auto text-left sm:text-center pointer-events-none"
          style={{ opacity: 0, ['--accent' as string]: firstAccent }}
        >
          <div
            ref={actRef}
            className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] mb-4"
            style={{ color: 'var(--accent)', opacity: 0 }}
          />
          <blockquote
            ref={quoteRef}
            className="font-['Cinzel',serif] italic text-xl sm:text-3xl leading-snug text-slate-100 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] min-h-[3.5em] sm:min-h-[2.8em]"
          />
          <p
            ref={narrRef}
            className="mt-3 font-mono text-xs sm:text-sm leading-relaxed text-slate-300/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] min-h-[5em]"
          />
          <span
            ref={caretRef}
            aria-hidden="true"
            className="inline-block w-[2px] h-4 align-middle"
            style={{ background: 'var(--accent)' }}
          />
        </div>

        {/* Music lens mute control — shares site-wide audio store */}
        <button
          type="button"
          onClick={() => {
            const next = Audio.getInstance().toggleMusicMute();
            Audio.getInstance().playToggle(!next);
          }}
          title={content.controls.audioTitle}
          aria-label={content.controls.audioTitle}
          aria-pressed={musicActive}
          className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 p-2 text-slate-400 hover:text-white opacity-60 hover:opacity-100 transition-opacity cursor-pointer group"
        >
          {musicActive ? (
            <Volume2 className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
          ) : (
            <VolumeX className="w-5 h-5 text-rose-400/80 group-hover:scale-110 transition-transform" />
          )}
        </button>
      </div>
    </section>
  );
};

export default StorySection;
