/**
 * STORY UTILITIES
 * ---------------
 * The editable storyboard timeline (data from `confs/story.edn`), plus the
 * mathematics, noise generation, and timeline interpolation functions for the
 * Orion's Belt storyboard / scroll-movie section. Everything is a pure
 * function of the timeline clock `t` (seconds), so scrolling up replays the
 * film in reverse seamlessly.
 */
import { confSurface } from '@/configs/surface';

/* ---- storyboard data (confs/story.edn, combined with the story conf) --- */

export interface StoryChapter {
  /** Shot start on the timeline, in seconds. */
  start: number;
  /** Shot end on the timeline, in seconds. Gaps between shots become black + perlin fuzz. */
  end: number;
  /** First / last still (1-based, from the frame directory) played across the shot. */
  frameStart: number;
  frameEnd: number;
  act: string;
  title: string;
  quote: string;
  narrative: string;
  /** Accent colour (hex). */
  accent: string;
}

interface RawStoryEnergy {
  duration: number;
  samples: number[];
}

interface RawStory {
  section: unknown;
  chapters: StoryChapter[];
  energy: RawStoryEnergy;
}

const rawStory = confSurface.getProps<RawStory>('story');

export const STORY_CHAPTERS: StoryChapter[] = rawStory.chapters ?? [];

const rawEnergy = rawStory.energy ?? ({} as RawStoryEnergy);

/** Total runtime in seconds; matches the music file length. */
export const STORY_DURATION: number = rawEnergy.duration ?? 80;

/**
 * Normalised (0–1) RMS energy of the music, one sample per second (0..79),
 * measured from chopin-9.wav. Drives fuzz intensity so the black screens
 * build suspense with the waveform.
 */
export const STORY_ENERGY: number[] = (rawEnergy.samples ?? []).map((v: number) => v / 42);

/* ---- timeline mathematics ---------------------------------------------- */

export const FADE_DURATION = 0.9; // seconds of fade-to-black on each side of a shot
export const FUZZ_WIDTH = 192;
export const FUZZ_HEIGHT = 108;

/** Clamp number between 0 and 1 */
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Smooth Hermite interpolation (smoothstep) */
export const smooth = (v: number): number => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

/** Linearly interpolated music energy (0–1) at time t */
export const energyAt = (t: number, energyTrack: number[]): number => {
  if (!energyTrack || energyTrack.length === 0) return 0;
  const i = Math.max(0, Math.min(energyTrack.length - 1, Math.floor(t)));
  const j = Math.min(energyTrack.length - 1, i + 1);
  return energyTrack[i] + (energyTrack[j] - energyTrack[i]) * (t - i);
};

/** Shot visibility (0 = black gap, 1 = fully shown) with smooth cosine-like edge fades */
export const visibilityAt = (t: number, c: StoryChapter, fade = FADE_DURATION): number =>
  smooth((t - c.start) / fade) * smooth((c.end - t) / fade);

/** Calculate current frame number in chapter */
export const calculateFrameIndex = (
  t: number,
  start: number,
  end: number,
  frameStart: number,
  frameEnd: number,
): number => {
  const span = Math.max(0.001, end - start);
  const progress = clamp01((t - start) / span);
  return Math.min(
    frameEnd,
    frameStart + Math.floor(progress * (frameEnd - frameStart + 1)),
  );
};

/** Calculate typewriter character indices for quote and narrative */
export const calculateTypewriter = (
  t: number,
  start: number,
  end: number,
  quoteLen: number,
  narrLen: number,
): { q: number; n: number; typed: number; total: number } => {
  const span = end - start;
  const typeStart = start + 1.4;
  const avail = Math.max(0.5, span - 1.4 - 2.4);
  const total = quoteLen + narrLen;
  const cps = total / avail;
  const typed = Math.max(0, Math.min(total, Math.floor((t - typeStart) * cps)));
  const q = Math.min(quoteLen, typed);
  const n = Math.max(0, typed - quoteLen);
  return { q, n, typed, total };
};

/**
 * 2D/3D Perlin Noise Generator for organic space dust synthesis.
 */
export class PerlinNoise {
  private p: number[] = [];

  constructor(seed = 42) {
    const permutation = [
      151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,
      8,99,37,240,21,10,23,190,6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,
      35,11,32,57,177,33,88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,
      134,139,48,27,166,77,146,158,231,83,111,229,122,60,211,133,230,220,105,92,41,
      55,46,245,40,244,102,143,54,65,25,63,161,1,216,80,73,209,76,132,187,208,89,
      18,169,200,196,135,130,116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,
      250,124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,
      189,28,42,223,183,170,213,119,248,152,2,44,154,163,70,221,153,101,155,167,43,
      20,172,9,129,22,39,253,19,98,108,110,79,113,224,232,178,185,112,104,218,246,97,
      228,251,34,242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,239,
      107,49,192,214,31,181,199,106,157,184,84,204,176,115,121,50,45,127,4,150,254,
      138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180
    ];
    this.p = new Array(512);
    for (let i = 0; i < 256; i++) {
      this.p[i] = permutation[(i + seed) % 256];
      this.p[256 + i] = this.p[i];
    }
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }

  private grad(hash: number, x: number, y: number): number {
    const h = hash & 7;
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  public noise(x: number, y: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    x -= Math.floor(x);
    y -= Math.floor(y);

    const u = this.fade(x);
    const v = this.fade(y);

    const A = this.p[X] + Y;
    const B = this.p[X + 1] + Y;

    return this.lerp(
      v,
      this.lerp(u, this.grad(this.p[A], x, y), this.grad(this.p[B], x - 1, y)),
      this.lerp(u, this.grad(this.p[A + 1], x, y - 1), this.grad(this.p[B + 1], x - 1, y - 1))
    );
  }
}
