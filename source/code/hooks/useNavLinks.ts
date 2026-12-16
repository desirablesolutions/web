import { useMemo } from 'react';
import { useConf } from '@/hooks/useConf';
import { useTelemetryStore } from '@/stores/telemetry';
import { localize } from '@/utils/i18n';

export interface NavLink { id: string; href: string; label: string; short: string; icon?: string }

/** Primary navigation read from `confs/header.edn` `:props :links`, localized via the `routes` overlay. */
export function useNavLinks(): NavLink[] {
  const header = useConf('header');
  const locale = useTelemetryStore((s) => s.locale);
  return useMemo(() => {
    const links = header.links ?? [];
    const base = Object.fromEntries(links.map((l) => [l.id, l.label]));
    const labels = localize('routes', base, locale);
    return links
      .map((l) => ({
        id: l.id,
        href: l.href,
        label: labels[l.id] ?? l.label,
        short: l.short,
        icon: l.icon,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [header.links, locale]);
}
