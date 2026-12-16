import { useMemo } from 'react';
import { confs, i18n, type ConfName } from '@/configs/confs';
import { confSurface } from '@/configs/surface';
import { useTelemetryStore } from '@/stores/telemetry';
import { localize } from '@/utils/i18n';
import type { ResolvedView } from '@/libs/conf';

type Confs = typeof confs & { i18n: typeof i18n };
const all: Confs = { ...confs, i18n };

/** A conf's `:props` from /confs, deep-merged with the active locale's translation overlay. */
export function useConf<K extends ConfName | 'i18n'>(name: K): Confs[K] {
  const locale = useTelemetryStore((s) => s.locale);
  return useMemo(() => localize(name, all[name], locale), [name, locale]);
}

/** Full resolved view (`{ id, props, schema, data, actions }`) from the `@/libs/conf` surface. */
export function useConfView<K extends ConfName>(name: K): ResolvedView<Confs[K]> {
  const locale = useTelemetryStore((s) => s.locale);
  return useMemo(() => {
    const resolved = confSurface.resolveView<Confs[K]>(name);
    return {
      ...resolved,
      props: localize(name, all[name], locale),
    };
  }, [name, locale]);
}
