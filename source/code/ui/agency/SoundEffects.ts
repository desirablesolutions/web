'use client';

/**
 * Polyphonic Web Audio Piano & Tactile UI Synthesizer.
 * Plays warm harmonic piano notes (fundamental + 2nd/3rd partials with ADSR envelope)
 * on interactions across the site.
 */
const SCALE_FREQS = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private noteIdx = 0;

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined' || !this.enabled) return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  /** Plays a warm acoustic-style piano key with harmonic partials and decay. */
  public piano(freq?: number, duration = 0.42, gainLevel = 0.06) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const f = freq ?? SCALE_FREQS[this.noteIdx++ % SCALE_FREQS.length];
    const now = ctx.currentTime;

    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(gainLevel, now + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      master.connect(ctx.destination);

      // Fundamental + 2nd & 3rd piano harmonics
      [
        { ratio: 1, type: 'triangle' as OscillatorType, weight: 1 },
        { ratio: 2, type: 'sine' as OscillatorType, weight: 0.35 },
        { ratio: 3, type: 'sine' as OscillatorType, weight: 0.14 },
      ].forEach(({ ratio, type, weight }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f * ratio, now);
        g.gain.setValueAtTime(weight, now);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      });
    } catch {
      // ignore audio context restrictions
    }
  }

  public pop(freq?: number) {
    this.piano(freq, 0.28, 0.045);
  }

  public click() {
    this.piano(undefined, 0.32, 0.05);
  }

  public chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => this.piano(freq, 0.55, 0.05), i * 65);
    });
  }
}

export const soundFX = new SoundEngine();
