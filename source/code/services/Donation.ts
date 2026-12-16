import { Confetti } from '@/services/Confetti';
import { Audio } from '@/services/Audio';
import { useTelemetryStore } from '@/stores/telemetry';
import { site } from '@/configs/confs';

export class Donation {
  public static handleDonationClick(e?: React.MouseEvent): void {
    if (e) {
      e.preventDefault();
    }

    // Trigger celebration effects
    Confetti.fireCelestialBurst();
    Audio.getInstance().playCelebrationChime();
    useTelemetryStore.getState().triggerCelebration();

    // Open GoFundMe in a new tab after celebratory micro-interaction
    const targetUrl = site.social.donation;
    window.setTimeout(() => {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }, 450);
  }
}
