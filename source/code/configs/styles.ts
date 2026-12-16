/**
 * CENTRALIZED STYLE REGISTRY (backed by confs/styles.edn)
 * -------------------------------------------------------
 * Single source of truth for global antislop surface/type/button tokens and
 * per-view `outer` / `inner` presentational styles merged & deduplicated with
 * component invariant styles via `mergeClasses`.
 */
import { confSurface } from '@/configs/surface';
import { mergeClasses } from '@/utils/styles';

export interface GlobalStyleTokens {
  container: string;
  containerWide: string;
  panel: string;
  card: string;
  badgePill: string;
  displayH1: string;
  displayH2: string;
  proseLead: string;
  monoMeta: string;
  btnPrimary: string;
  btnGhost: string;
  filterBar: string;
}

export interface ViewStyleTokens {
  outer?: string;
  inner?: string;
  shell: string;
  accent: string;
  orgShell?: string;
  headerShell?: string;
  [key: string]: string | undefined;
}

export interface StylesConf {
  globals: GlobalStyleTokens;
  views: Record<string, ViewStyleTokens>;
}

export const stylesConf: StylesConf = confSurface.getProps<StylesConf>('styles');
export const globalStyles: GlobalStyleTokens = stylesConf.globals;

/** Resolve the centralized style tokens for a view slug (falling back cleanly). */
export function viewStyles(slug: string): ViewStyleTokens {
  return (
    stylesConf.views[slug] ?? {
      outer: 'relative w-full',
      inner: globalStyles.container,
      shell: globalStyles.container,
      accent: 'from-cyan-300 to-amber-300',
    }
  );
}

/**
 * Compose invariant component styles with EDN-defined presentational `outer` and `inner`
 * styles (loaded from `confs/styles.edn` and optional per-view `:props :styles`),
 * concatenating and deduplicating conflicting Tailwind utilities.
 */
export function composeViewStyles(
  slug: string,
  invariants?: { outer?: string; inner?: string },
  propStyles?: { outer?: string; inner?: string },
): { outer: string; inner: string; accent: string } {
  const tokens = viewStyles(slug);
  return {
    outer: mergeClasses(invariants?.outer, tokens.outer, propStyles?.outer),
    inner: mergeClasses(invariants?.inner, tokens.inner ?? tokens.shell, propStyles?.inner),
    accent: tokens.accent,
  };
}
