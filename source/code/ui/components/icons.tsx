import React from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Box,
  Briefcase,
  Compass,
  Coins,
  Cpu,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Hexagon,
  Landmark,
  Layers,
  Megaphone,
  Newspaper,
  Palette,
  Quote,
  Satellite,
  Scale,
  ScrollText,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Sprout,
  Stethoscope,
  Truck,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import {
  AWS,
  AppleDark,
  AppleLight,
  Azure,
  Bluesky,
  Canva,
  Chrome,
  Discord,
  Facebook,
  Figma,
  GitHubDark,
  GitHubLight,
  GitLab,
  Google,
  GoogleCloud,
  Hashnode,
  HuggingFace,
  Instagram,
  Jira,
  LinkedIn,
  Mastodon,
  Meta,
  Microsoft,
  Notion,
  OpenAI,
  Pinterest,
  Reddit,
  Safari,
  Slack,
  Telegram,
  ThreadsDark,
  ThreadsLight,
  TikTok,
  WhatsApp,
  XDark,
  XLight,
  YouTube,
} from 'developer-icons';

/**
 * ICON REGISTRY
 * -------------
 * The one place lucide & developer-icons components are bound to a name.
 */
const iconRegistry = {
  compass: Compass,
  layers: Layers,
  coins: Coins,
  satellite: Satellite,
  scroll: ScrollText,
  book: BookOpen,
  'graduation-cap': GraduationCap,
  education: GraduationCap,
  stethoscope: Stethoscope,
  sprout: Sprout,
  utensils: UtensilsCrossed,
  newspaper: Newspaper,
  landmark: Landmark,
  briefcase: Briefcase,
  'heart-handshake': HeartHandshake,
  wrench: Wrench,
  truck: Truck,
  palette: Palette,
  globe: Globe2,
  box: Box,
  'arrow-right': ArrowRight,
  quote: Quote,
  sparkles: Sparkles,
  scale: Scale,
  'shield-alert': ShieldAlert,
  megaphone: Megaphone,
  cpu: Cpu,
  'shopping-bag': ShoppingBag,
  hexagon: Hexagon,
  bot: Bot,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconRegistry;
export type NavIconName = IconName;

/** Resolve a conf icon name into a lucide component (or `fallback` if unknown). */
export function useIcon(
  name: string | undefined,
  fallback?: LucideIcon,
): LucideIcon | undefined {
  if (name && name in iconRegistry) return iconRegistry[name as IconName];
  return fallback;
}

/** Back-compat alias for header nav icon lookup. */
export const navIcon = useIcon;

/* ── BRAND ICON REGISTRY (developer-icons) ─────────────────────────────────── */

type DevIconComponent = React.ComponentType<{ size?: number; className?: string }>;

interface BrandIconPair {
  dark: DevIconComponent;
  light?: DevIconComponent;
}

const brandIconRegistry: Record<string, BrandIconPair> = {
  apple: { dark: AppleLight, light: AppleDark },
  'apple notes': { dark: AppleLight, light: AppleDark },
  'apple icloud': { dark: AppleLight, light: AppleDark },
  microsoft: { dark: Microsoft },
  'microsoft 365': { dark: Microsoft },
  'microsoft teams': { dark: Microsoft },
  azure: { dark: Azure },
  google: { dark: Google },
  'google / alphabet': { dark: Google },
  'google docs': { dark: Google },
  'google sheets': { dark: Google },
  'google drive': { dark: Google },
  'google search': { dark: Google },
  'google cloud': { dark: GoogleCloud },
  chrome: { dark: Chrome },
  safari: { dark: Safari },
  amazon: { dark: AWS },
  aws: { dark: AWS },
  meta: { dark: Meta },
  facebook: { dark: Facebook },
  instagram: { dark: Instagram },
  whatsapp: { dark: WhatsApp },
  'x / twitter': { dark: XLight, light: XDark },
  tiktok: { dark: TikTok },
  linkedin: { dark: LinkedIn },
  notion: { dark: Notion },
  slack: { dark: Slack },
  discord: { dark: Discord },
  jira: { dark: Jira },
  github: { dark: GitHubLight, light: GitHubDark },
  'openai / chatgpt': { dark: OpenAI },
  figma: { dark: Figma },
  canva: { dark: Canva },
  youtube: { dark: YouTube },
  bluesky: { dark: Bluesky },
  mastodon: { dark: Mastodon },
  reddit: { dark: Reddit },
  telegram: { dark: Telegram },
  threads: { dark: ThreadsLight, light: ThreadsDark },
  pinterest: { dark: Pinterest },
  gitlab: { dark: GitLab },
  hashnode: { dark: Hashnode },
  'hugging face': { dark: HuggingFace },
};

export function hasBrandIcon(name: string): boolean {
  return name.trim().toLowerCase() in brandIconRegistry;
}

/**
 * Renders a theme-aware `developer-icons` brand logo stylized inside the site's
 * obsidian/light glass token container, falling back to a crisp Cinzel monogram.
 */
export const BrandIcon: React.FC<{
  name: string;
  monogram?: string;
  size?: number;
  className?: string;
}> = ({ name, monogram, size = 20, className = '' }) => {
  const key = name.trim().toLowerCase();
  const pair = brandIconRegistry[key];

  if (!pair) {
    const letter = (monogram || name.slice(0, 1)).toUpperCase();
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-xl bg-slate-950/85 light:bg-slate-100 border border-rose-500/40 font-['Cinzel',serif] font-black text-rose-200 light:text-rose-700 shrink-0 ${className}`}
        style={{ width: size + 14, height: size + 14, fontSize: Math.max(12, Math.round(size * 0.68)) }}
      >
        {letter}
      </span>
    );
  }

  const DarkIcon = pair.dark;
  const LightIcon = pair.light ?? pair.dark;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-xl bg-slate-950/85 light:bg-white/95 border border-rose-500/35 light:border-slate-300 shadow-[0_0_16px_rgba(244,63,94,0.14)] shrink-0 ${className}`}
      style={{ width: size + 14, height: size + 14 }}
    >
      <DarkIcon size={size} className="hidden dark:block" />
      <LightIcon size={size} className="block dark:hidden" />
    </span>
  );
};
