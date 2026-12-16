import { profile as profileConf } from '@/configs/confs';

export interface AccountProfile {
  name: string;
  handle: string;
  plan: string;
  tier: string;
  statusLabel: string;
  online: boolean;
  version: string;
}

export class Account {
  private static instance: Account | null = null;
  private currentAccount: AccountProfile;
  private listeners = new Set<(account: AccountProfile) => void>();

  private constructor() {
    const { member, version } = profileConf;
    this.currentAccount = {
      ...member,
      version,
    };
  }

  public static getInstance(): Account {
    if (!Account.instance) {
      Account.instance = new Account();
    }
    return Account.instance;
  }

  public getAccount(): AccountProfile {
    return { ...this.currentAccount };
  }

  public updateStatus(online: boolean): void {
    this.currentAccount = {
      ...this.currentAccount,
      online,
      statusLabel: online ? 'Architect Verified' : 'Offline Mode',
    };
    this.notify();
  }

  public subscribe(listener: (account: AccountProfile) => void): () => void {
    this.listeners.add(listener);
    listener(this.getAccount());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const current = this.getAccount();
    this.listeners.forEach((fn) => fn(current));
  }
}

export default Account;
