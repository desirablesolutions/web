import { useCallback } from 'react';
import { api } from '@/api/container';
import { useAudioFeedback } from '@/hooks/useAudioFeedback';
import { pricing as pricingConf } from '@/configs/confs';

export interface CheckoutOptions {
  tierId?: string;
  isAnnual?: boolean;
}

export const usePayment = () => {
  const donationFunnel = api.get('donation');
  const { playCelebration } = useAudioFeedback();

  const handleDonation = useCallback(
    (e?: React.MouseEvent) => {
      donationFunnel.handleDonationClick(e);
    },
    [donationFunnel]
  );

  const startCheckout = useCallback(
    (options: CheckoutOptions = {}) => {
      playCelebration();
      const baseUrl = pricingConf.membership.baseUrl;
      const tierParam = options.tierId ? `?tier=${options.tierId}` : '';
      const billingParam = options.isAnnual !== undefined ? `&billing=${options.isAnnual ? 'annual' : 'monthly'}` : '';
      const targetUrl = `${baseUrl}${tierParam}${billingParam}`;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    },
    [playCelebration]
  );

  return {
    handleDonation,
    startCheckout,
  };
};

export default usePayment;
