import { useEffect } from 'react';
import { i18n } from '@/configs/confs';
import { useTelemetryStore } from '@/stores/telemetry';

/**
 * Adopt the active locale once on the client (SSR always renders the default).
 * Priority: URL `?lang=<code>` parameter > persisted localStorage locale.
 */
export function useLocaleInit(): void {
  const setLocale = useTelemetryStore((s) => s.setLocale);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang')?.trim().toLowerCase();
    const saved = localStorage.getItem(i18n.storageKey);
    const target = urlLang || saved;
    if (target) setLocale(target);
  }, [setLocale]);
}
