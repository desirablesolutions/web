export interface NewsletterSubscriptionResult {
  success: boolean;
  message: string;
  email: string;
}

export class Newsletter {
  private static instance: Newsletter | null = null;
  private subscribedEmails = new Set<string>();

  private constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('logos_newsletter_subscribers');
        if (stored) {
          const list = JSON.parse(stored);
          if (Array.isArray(list)) list.forEach((e) => this.subscribedEmails.add(e));
        }
      } catch (e) {
        console.warn('Newsletter storage read failed:', e);
      }
    }
  }

  public static getInstance(): Newsletter {
    if (!Newsletter.instance) {
      Newsletter.instance = new Newsletter();
    }
    return Newsletter.instance;
  }

  public async subscribe(email: string): Promise<NewsletterSubscriptionResult> {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      return {
        success: false,
        message: 'Invalid coordinate address. Please enter a valid email.',
        email: trimmed,
      };
    }

    this.subscribedEmails.add(trimmed);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          'logos_newsletter_subscribers',
          JSON.stringify(Array.from(this.subscribedEmails))
        );
      } catch (e) {
        console.warn('Newsletter storage write failed:', e);
      }
    }

    return {
      success: true,
      message: 'Transmission locked. You will receive kernel dispatches directly.',
      email: trimmed,
    };
  }

  public isSubscribed(email: string): boolean {
    return this.subscribedEmails.has(email.trim().toLowerCase());
  }
}

export default Newsletter;
