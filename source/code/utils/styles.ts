/**
 * CLASS MERGE & DEDUPLICATION UTILITY
 * -----------------------------------
 * Concatenates invariant component styles with EDN-defined presentational
 * `outer` / `inner` style props, deduplicating exact tokens and resolving
 * conflicting Tailwind utility groups (later class wins).
 */

const CONFLICT_PREFIXES = [
  'p-', 'px-', 'py-', 'pt-', 'pr-', 'pb-', 'pl-',
  'm-', 'mx-', 'my-', 'mt-', 'mr-', 'mb-', 'ml-',
  'w-', 'min-w-', 'max-w-', 'h-', 'min-h-', 'max-h-',
  'gap-', 'gap-x-', 'gap-y-',
  'rounded-', 'border-', 'bg-', 'text-', 'font-', 'tracking-', 'leading-',
  'z-', 'top-', 'right-', 'bottom-', 'left-', 'inset-',
  'opacity-', 'shadow-', 'backdrop-blur-',
];

const DISPLAY_TOKENS = new Set([
  'block', 'inline-block', 'inline', 'flex', 'inline-flex',
  'grid', 'inline-grid', 'hidden', 'contents',
]);

const POSITION_TOKENS = new Set(['static', 'fixed', 'absolute', 'relative', 'sticky']);

function conflictKey(token: string): string {
  // Split variant prefixes (e.g. `sm:px-6` -> variant `sm:`, utility `px-6`)
  const lastColon = token.lastIndexOf(':');
  const variant = lastColon >= 0 ? token.slice(0, lastColon + 1) : '';
  const util = lastColon >= 0 ? token.slice(lastColon + 1) : token;

  if (DISPLAY_TOKENS.has(util)) return `${variant}__display`;
  if (POSITION_TOKENS.has(util)) return `${variant}__position`;

  // Distinguish text-color vs text-size (e.g. text-sm vs text-cyan-300)
  if (util.startsWith('text-')) {
    const rest = util.slice(5);
    if (/^(xs|sm|base|lg|xl|\d+xl|\[.*rem\]|\[.*px\]|\[clamp)/.test(rest)) {
      return `${variant}__text-size`;
    }
    if (/^(left|center|right|justify|start|end)$/.test(rest)) {
      return `${variant}__text-align`;
    }
    return `${variant}__text-color`;
  }

  for (const prefix of CONFLICT_PREFIXES) {
    if (util.startsWith(prefix)) {
      return `${variant}${prefix}`;
    }
  }

  return token;
}

/**
 * Concatenate and deduplicate Tailwind class strings.
 * Later arguments override earlier conflicting utilities (e.g. EDN presentational
 * `outer`/`inner` props cleanly extend or override invariant component defaults).
 */
export function mergeClasses(...inputs: Array<string | false | null | undefined>): string {
  const ordered = new Map<string, string>();
  for (const input of inputs) {
    if (!input) continue;
    for (const raw of input.trim().split(/\s+/)) {
      if (!raw) continue;
      const key = conflictKey(raw);
      if (ordered.has(key)) ordered.delete(key);
      ordered.set(key, raw);
    }
  }
  return Array.from(ordered.values()).join(' ');
}

export const cn = mergeClasses;
export default mergeClasses;
