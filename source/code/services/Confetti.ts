import confetti from 'canvas-confetti';

export class Confetti {
  public static fireCelestialBurst(): void {
    if (typeof window === 'undefined') return;

    // Cosmic star burst from center
    confetti({
      particleCount: 80,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#38bdf8', '#818cf8', '#f59e0b', '#ec4899', '#ffffff'],
      shapes: ['star', 'circle'],
      scalar: 1.2,
      ticks: 200,
      gravity: 0.8,
      drift: 0.1,
    });

    // Secondary side flares
    window.setTimeout(() => {
      confetti({
        particleCount: 40,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#38bdf8', '#a855f7', '#fbbf24'],
      });
      confetti({
        particleCount: 40,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#38bdf8', '#a855f7', '#fbbf24'],
      });
    }, 200);
  }
}
