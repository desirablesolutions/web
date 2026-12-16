import { useState, useEffect } from 'react';
import { api } from '@/api/container';
import type { AccountProfile } from '@/services/Account';

export const useAccount = () => {
  const accountService = api.get('account');
  const [account, setAccount] = useState<AccountProfile>(accountService.getAccount());

  useEffect(() => {
    return accountService.subscribe((acc) => setAccount(acc));
  }, [accountService]);

  const setOnline = (online: boolean) => {
    accountService.updateStatus(online);
  };

  return {
    account,
    setOnline,
  };
};

export default useAccount;
