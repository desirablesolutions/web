import { useState, useCallback } from 'react';
import { api } from '@/api/container';
import { useAudioFeedback } from '@/hooks/useAudioFeedback';

export const useNewsletter = () => {
  const newsletterService = api.get('newsletter');
  const { playChirp, playCelebration } = useAudioFeedback();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ success?: boolean; message?: string }>({});

  const subscribe = useCallback(
    async (email: string) => {
      setLoading(true);
      playChirp();
      try {
        const result = await newsletterService.subscribe(email);
        setStatus(result);
        if (result.success) {
          playCelebration();
        }
        return result;
      } finally {
        setLoading(false);
      }
    },
    [newsletterService, playChirp, playCelebration]
  );

  return {
    subscribe,
    loading,
    status,
    isSubscribed: (email: string) => newsletterService.isSubscribed(email),
  };
};

export default useNewsletter;
