import { useAudioStore } from '@/stores/audio';

/** Near-zero gain — exponential ramps require a value > 0, not absolute 0. */
const NSILENT = 0.0001;

/**
 * AUDIO CONTROLLER — the unified audio and mute authority of LOGOS-OS.
 *
 * ALL sound routes through here: procedural celestial synthesizer voice,
 * the Chopin music track, spacey cute interaction SFX, and external tracks.
 *
 * Mute Authority Architecture:
 * - Master Mute (`muted`): global authority toggled by navbar / hero audio buttons.
 * - Music Mute Lens (`musicMuted`): dedicated lens into the music audio stream (Chopin),
 *   allowing the user to silence music in the story section while keeping celestial SFX active.
 * - Both mute controls affect and synchronize with the same `useAudioStore` site-wide.
 */
export class Audio {
  private static instance: Audio | null = null;
  private ctx: AudioContext | null = null;
  private sfxOnlyCtx: AudioContext | null = null;
  private boopStep = 0;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private baseVolume = 0.5;
  private muted = false;
  private musicMuted = false;
  private muteListeners = new Set<(muted: boolean) => void>();
  private musicMuteListeners = new Set<(muted: boolean) => void>();
  private registeredTracks = new Set<HTMLAudioElement>();

  private constructor() {}

  public static getInstance(): Audio {
    if (!Audio.instance) {
      Audio.instance = new Audio();
    }
    return Audio.instance;
  }

  public async init(): Promise<void> {
    if (typeof window === 'undefined') return;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return;
    }

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.muted ? NSILENT : this.baseVolume, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Dedicated SFX bus (interaction-based sounds only — no persistent drone, heartbeat, or global music)
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
    this.sfxGain.connect(this.masterGain);
  }

  /**
   * Scroll progress hook (no-op for music playback).
   * Music playback is strictly bounded to registered media widgets (e.g. AutoPlayAudio)
   * so tracks never play outside their viewport bounds or double-play.
   */
  public setScrollProgress(_progress: number, _velocity: number = 0): void {
    // Intentionally empty: bounded media widgets own their own viewport-scoped playback.
  }

  public playMidiNote(freq: number, velocity: number = 0.5): void {
    if (this.muted) return;
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const gainVal = 0.08 * Math.max(0.1, Math.min(1.0, velocity));
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.65);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // CUTE, SPACEY, FUTURISTIC INTERACTION SFX (Web Audio Synthesized)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Spacey Glass Click — crystalline harmonic impulse with high shimmer sparkle.
   */
  public playGlassClick(): void {
    if (this.muted) return;
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1800, now);
    osc1.frequency.exponentialRampToValueAtTime(3200, now + 0.04);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(3600, now);
    osc2.frequency.exponentialRampToValueAtTime(4800, now + 0.03);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.07);
    osc2.stop(now + 0.07);
  }

  /**
   * Cute Spacey Chirp — playful high-tech robotic blip with rapid pitch drop.
   */
  public playChirp(): void {
    if (this.muted) return;
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  /**
   * Futuristic Warp Pulse — dimensional resonant frequency rise with sub-bass drop.
   */
  public playWarp(): void {
    if (this.muted) return;
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(440, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.16);
    filter.Q.setValueAtTime(4.0, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.24);
  }

  /**
   * Cute Futuristic Toggle Chime — ascending major third when activated, descending tone when deactivated.
   */
  public playToggle(state: boolean): void {
    if (this.muted) return;
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const freq1 = state ? 783.99 : 987.77; // G5 or B5
    const freq2 = state ? 987.77 : 659.25; // B5 or E5

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq1, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq2, now + 0.05);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);

    osc1.start(now);
    osc1.stop(now + 0.05);
    osc2.start(now + 0.05);
    osc2.stop(now + 0.15);
  }

  /**
   * Subtle Magnetic Tick for sliders, steppers, and tab switches.
   */
  public playTick(): void {
    if (this.muted) return;
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2400, now);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /**
   * Ethereal Hover Chime — warm cosmic harmonic interval.
   */
  public playHoverChime(): void {
    if (this.muted) return;
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /**
   * Starlight Celebration Cascade — shimmering ascending pentatonic arpeggio.
   */
  public playCelebrationChime(): void {
    if (this.muted) return;
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];

    notes.forEach((freq, index) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.05);

      gain.gain.setValueAtTime(0.22, now + index * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.05 + 0.9);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + index * 0.05);
      osc.stop(now + index * 0.05 + 1.0);
    });
  }

  /**
   * Returns an active AudioContext + output node for lightweight UI click SFX
   * without unexpectedly booting the ambient drone/Chopin track.
   */
  private ensureSfxBus(): { ctx: AudioContext; out: AudioNode } | null {
    if (typeof window === 'undefined' || this.muted) return null;
    if (this.ctx && this.sfxGain) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return { ctx: this.ctx, out: this.sfxGain };
    }
    if (!this.sfxOnlyCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return null;
      this.sfxOnlyCtx = new AudioContextClass();
    }
    if (this.sfxOnlyCtx.state === 'suspended') {
      this.sfxOnlyCtx.resume().catch(() => {});
    }
    return { ctx: this.sfxOnlyCtx, out: this.sfxOnlyCtx.destination };
  }

  /**
   * Normal Mode UI Click — deadened sci-fi boop/beep (soft lowpass-damped synth click).
   */
  public playButtonBoop(): void {
    const bus = this.ensureSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const pitches = [340, 410, 290, 380];
    const startFreq = pitches[this.boopStep++ % pitches.length]!;
    const endFreq = startFreq * 0.62;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.048);

    // Deadened lowpass cutoff so it sounds muted, soft, and tactile
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(760, now);
    filter.Q.setValueAtTime(1.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    osc.start(now);
    osc.stop(now + 0.065);
  }

  /**
   * Holiday Mode UI Click — cute ~1s sleigh-bell shake (3 delicate metallic shakes).
   */
  public playHolidayBell(): void {
    const bus = this.ensureSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // 3 rhythmic sleigh-bell shakes spanning ~0.95s
    const shakes = [0, 0.16, 0.34];
    const partials = [2637, 3520, 4186, 5274, 6271];

    shakes.forEach((offset, sIdx) => {
      const shakeTime = now + offset;
      const shakeAmp = sIdx === 2 ? 0.024 : 0.032;

      partials.forEach((freq, pIdx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const detune = (Math.random() - 0.5) * 28;
        const dur = sIdx === 2 ? 0.52 : 0.24;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + detune, shakeTime);

        gain.gain.setValueAtTime(0.0001, shakeTime);
        gain.gain.linearRampToValueAtTime(shakeAmp / (1 + pIdx * 0.45), shakeTime + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, shakeTime + dur);

        osc.connect(gain);
        gain.connect(out);

        osc.start(shakeTime);
        osc.stop(shakeTime + dur + 0.02);
      });
    });
  }

  /**
   * Unified UI button click sound dispatcher: holiday bells vs. deadened sci-fi boops.
   */
  public playUiClick(isHoliday: boolean): void {
    if (this.muted) return;
    if (isHoliday) {
      this.playHolidayBell();
    } else {
      this.playButtonBoop();
    }
  }

  public setVolume(vol: number): void {
    this.baseVolume = Math.max(0, Math.min(1, vol));
    if (this.muted || !this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(this.baseVolume, this.ctx.currentTime, 0.1);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // UNIFIED MUTE & MUSIC LENS AUTHORITY
  // ─────────────────────────────────────────────────────────────────────────────

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public muteAll(): void {
    this.applyMute(true);
  }

  public unMuteAll(): void {
    this.applyMute(false);
  }

  /**
   * Toggles master mute; returns the new state. Synchronizes site-wide.
   */
  public toggleMute(): boolean {
    this.applyMute(!this.muted);
    return this.muted;
  }

  /**
   * Toggles music mute lens; returns the new state. Synchronizes site-wide.
   */
  public toggleMusicMute(): boolean {
    this.applyMusicMute(!this.musicMuted);
    return this.musicMuted;
  }

  public setMusicMuted(muted: boolean): void {
    this.applyMusicMute(muted);
  }

  public onMuteChange(listener: (muted: boolean) => void): () => void {
    this.muteListeners.add(listener);
    listener(this.muted);
    return () => {
      this.muteListeners.delete(listener);
    };
  }

  public onMusicMuteChange(listener: (muted: boolean) => void): () => void {
    this.musicMuteListeners.add(listener);
    listener(this.musicMuted);
    return () => {
      this.musicMuteListeners.delete(listener);
    };
  }

  public registerTrack(el: HTMLAudioElement): void {
    // Deduplicate by src so the same audio asset can never double-play over itself.
    this.registeredTracks.forEach((existing) => {
      if (existing !== el && existing.src && existing.src === el.src) {
        existing.pause();
        this.registeredTracks.delete(existing);
      }
    });
    this.registeredTracks.add(el);
    el.muted = this.muted || this.musicMuted;
  }

  public unregisterTrack(el: HTMLAudioElement): void {
    el.pause();
    this.registeredTracks.delete(el);
  }

  private applyMute(next: boolean): void {
    this.muted = next;

    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(next ? NSILENT : this.baseVolume, this.ctx.currentTime, 0.05);
    }

    const effectiveMusicMuted = next || this.musicMuted;

    this.registeredTracks.forEach((el) => {
      el.muted = effectiveMusicMuted;
      if (effectiveMusicMuted) {
        el.pause();
      }
    });

    this.muteListeners.forEach((cb) => cb(this.muted));
    useAudioStore.getState().setMuted(this.muted);
  }

  private applyMusicMute(next: boolean): void {
    this.musicMuted = next;
    const effectiveMusicMuted = this.muted || this.musicMuted;

    this.registeredTracks.forEach((el) => {
      el.muted = effectiveMusicMuted;
      if (effectiveMusicMuted) {
        el.pause();
      }
    });

    this.musicMuteListeners.forEach((cb) => cb(this.musicMuted));
    useAudioStore.getState().setMusicMuted(this.musicMuted);
  }

  public dispose(): void {
    this.registeredTracks.forEach((el) => {
      el.pause();
    });
    this.registeredTracks.clear();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.muteListeners.clear();
    this.musicMuteListeners.clear();
  }
}

export default Audio;
