/** Linearly ramp an element's volume to `target` over `ms`; returns a cancel function. */
export function fadeTo(el: HTMLAudioElement, target: number, ms: number, onDone?: () => void): () => void {
  const from = el.volume;
  const start = performance.now();
  let raf = 0;
  const step = (now: number) => {
    const k = ms <= 0 ? 1 : Math.min(1, (now - start) / ms);
    el.volume = Math.min(1, Math.max(0, from + (target - from) * k));
    if (k < 1) raf = requestAnimationFrame(step);
    else onDone?.();
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
