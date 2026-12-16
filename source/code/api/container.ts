import { Account } from '@/services/Account';
import { Newsletter } from '@/services/Newsletter';
import { Donation } from '@/services/Donation';
import { Audio } from '@/services/Audio';
import { Confetti } from '@/services/Confetti';

/**
 * Dependency Injection (DI) Service Registry for LOGOS-OS.
 * Components resolve their multifaceted data and capabilities through this container,
 * allowing decoupled clients and mock test harnesses.
 */
export interface ServiceRegistry {
  account: Account;
  newsletter: Newsletter;
  donation: typeof Donation;
  audio: Audio;
  confetti: typeof Confetti;
}

class ApiContainer {
  private static instance: ApiContainer | null = null;
  private services: ServiceRegistry;

  private constructor() {
    this.services = {
      account: Account.getInstance(),
      newsletter: Newsletter.getInstance(),
      donation: Donation,
      audio: Audio.getInstance(),
      confetti: Confetti,
    };
  }

  public static getInstance(): ApiContainer {
    if (!ApiContainer.instance) {
      ApiContainer.instance = new ApiContainer();
    }
    return ApiContainer.instance;
  }

  public get<K extends keyof ServiceRegistry>(key: K): ServiceRegistry[K] {
    return this.services[key];
  }

  public set<K extends keyof ServiceRegistry>(key: K, service: ServiceRegistry[K]): void {
    this.services[key] = service;
  }

  public getAll(): ServiceRegistry {
    return { ...this.services };
  }
}

export const api = ApiContainer.getInstance();
export default api;
