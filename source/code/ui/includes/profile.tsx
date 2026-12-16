import React, { useState, useEffect, useRef } from 'react';
import { profile as profileConf } from '@/configs/confs';
import { useAudioFeedback } from '@/hooks/useAudioFeedback';
import type { AccountProfile } from '@/services/Account';
import { useAccount } from '@/hooks/useAccount';
import { useCartStore } from '@/stores/cart';
import { useTelemetryStore } from '@/stores/telemetry';
import {
  ChevronDown,
  Crown,
  BadgeCheck,
  GitBranch,
  LifeBuoy,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';

/* ── PROFILE — conf-driven sign-in pill (no auth backend yet) ────────────────
 * An archetype member rendered from `models/confs/profile.toml` with a fully
 * wired dropdown: :plan, :member-status, :version, :help. Navbar chrome stays
 * dark in both themes (see surface.css), so this pill follows the navbar's
 * obsidian-glass language rather than the `surface` utility.
 */

/**
 * PROFILEICON — avatar node with the live membership status indicator
 * (:indicator) — an emerald pulse dot when `online`.
 */
export const ProfileIcon: React.FC<{ online: boolean; name: string; className?: string }> = ({
  online,
  name,
  className = '',
}) => (
  <span className={`relative inline-flex shrink-0 ${className}`} aria-hidden="true">
    <span className="flex w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500/30 via-sky-500/20 to-emerald-500/25 border border-cyan-400/50 items-center justify-center font-mono text-[11px] font-bold text-cyan-200 shadow-[0_0_10px_rgba(56,189,248,0.25)]">
      {name.slice(0, 1).toUpperCase()}
    </span>
    {/* :status :indicator */}
    <span
      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${
        online ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
      }`}
      title={online ? 'online' : 'offline'}
    />
  </span>
);

/**
 * PROFILEBADGE — name + plan text and the dropdown chevron.
 */
export const ProfileBadge: React.FC<{ name: string; plan: string }> = ({
  name,
  plan,
}) => (
  <span className="hidden md:flex flex-col items-start leading-none min-w-0">
    <span className="font-mono text-xs font-bold tracking-wider text-slate-100 truncate-token">
      {name}
    </span>
    <span className="mt-0.5 text-[9px] font-mono uppercase tracking-widest text-cyan-400/80 truncate-token">
      {plan}
    </span>
  </span>
);

/**
 * PROFILEROW — one dropdown row: icon, label, value (or action).
 */
export const ProfileRow: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  href?: string;
}> = ({ icon: Icon, label, value, href }) => {
  const content = (
    <span className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-mono text-slate-200 light:text-slate-800 hover:text-cyan-200 light:hover:text-cyan-900 hover:bg-slate-800 light:hover:bg-slate-100 transition-colors">
      <Icon className="w-3.5 h-3.5 shrink-0 text-cyan-400 light:text-cyan-700" />
      <span className="text-slate-400 light:text-slate-500 shrink-0">{label}</span>
      <span className="flex-1 text-right truncate-token">{value}</span>
    </span>
  );
  return href ? (
    <a href={href} className="block">
      {content}
    </a>
  ) : (
    <div>{content}</div>
  );
};

/**
 * PROFILEDROPDOWN — the :plan / :member-status / :version / :help menu,
 * rendered entirely from the profile conf.
 */
export const ProfileDropdown: React.FC<{ open: boolean; account?: AccountProfile }> = ({
  open,
  account: accountProp,
}) => {
  const { items: cartItems, updateQty, removeItem } = useCartStore();
  const { formatAmount } = useTelemetryStore();

  if (!open) return null;
  const { member: defaultMember, labels, version } = profileConf;
  const member = accountProp ?? defaultMember;
  const cartCount = cartItems.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cartItems.reduce((s, c) => s + c.price * c.qty, 0);

  return (
    <div
      role="menu"
      aria-label={labels.profile}
      className="absolute right-0 top-full mt-2.5 w-72 p-2.5 rounded-2xl dark:bg-slate-950 light:!bg-white text-slate-100 light:text-slate-900 border border-cyan-500/40 light:border-slate-300 shadow-[0_16px_48px_rgba(0,0,0,0.65)] light:shadow-[0_16px_48px_rgba(15,23,42,0.18)] z-plate flex flex-col gap-0.5 animate-[fadeIn_0.15s_ease-out]"
    >
      {/* Identity header -> links to /account dashboard */}
      <a
        href="/account"
        className="flex items-center gap-2.5 px-3 py-2.5 mb-0.5 rounded-lg dark:bg-slate-900 light:!bg-slate-100 border border-slate-800 light:border-slate-200 hover:border-cyan-500/50 transition-colors"
      >
        <ProfileIcon online={member.online} name={member.name} />
        <span className="flex flex-col min-w-0 leading-none">
          <span className="font-mono text-xs font-bold text-slate-100 light:text-slate-900 truncate-token">
            {member.name}
          </span>
          <span className="mt-1 text-[9px] font-mono text-slate-400 light:text-slate-600 uppercase tracking-wider truncate-token">
            {member.handle}
          </span>
        </span>
        <span className="ml-auto text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-cyan-950 light:bg-cyan-100 border border-cyan-500/40 light:border-cyan-300 text-cyan-300 light:text-cyan-800 uppercase">
          {member.tier}
        </span>
      </a>

      {/* :plan :member-status :version :help -> wired to /account/* subroutes */}
      <ProfileRow icon={Crown} label={labels.plan} value={member.plan} href="/account/plan" />
      <ProfileRow
        icon={BadgeCheck}
        label={labels.memberStatus}
        href="/account/status"
        value={
          <span className="flex items-center justify-end gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${member.online ? 'bg-emerald-400' : 'bg-slate-500'}`} />
            {member.statusLabel}
          </span>
        }
      />
      <ProfileRow icon={GitBranch} label={labels.version} value={version} href="/account/version" />
      <ProfileRow icon={LifeBuoy} label={labels.help} value="open →" href="/account/help" />

      {/* Functional Sovereign Bag / Cart Section -> links to /account/cart */}
      <div className="mt-1.5 pt-2 border-t border-slate-800/80 light:border-slate-200">
        <a
          href="/account/cart"
          className="flex items-center justify-between px-2 mb-1.5 font-mono text-[10px] uppercase tracking-wider hover:opacity-85 transition-opacity"
        >
          <span className="inline-flex items-center gap-1.5 text-cyan-300 light:text-cyan-700 font-bold">
            <ShoppingBag className="w-3 h-3" />
            <span>Cart ({cartCount})</span>
          </span>
          <span className="text-amber-300 light:text-amber-700 font-bold">
            {formatAmount(cartTotal)}
          </span>
        </a>

        {cartItems.length === 0 ? (
          <a
            href="/account/cart"
            className="block px-2 py-2 text-[11px] font-mono text-slate-400 hover:text-cyan-300 text-center transition-colors"
          >
            Bag is empty
          </a>
        ) : (
          <ul className="space-y-1.5 max-h-36 overflow-y-auto px-1">
            {cartItems.map((item) => (
              <li
                key={`${item.id}-${item.variant}`}
                className="p-2 rounded-lg dark:bg-slate-900/90 light:!bg-slate-100 border border-slate-800 light:border-slate-200 hover:border-cyan-500/40 flex items-center justify-between gap-2 text-[11px] font-mono transition-colors"
              >
                <a href="/account/cart" className="min-w-0 flex-1 block">
                  <div className="text-slate-100 light:text-slate-900 font-semibold truncate hover:text-cyan-300">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {item.variant} · {formatAmount(item.price * item.qty)}
                  </div>
                </a>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.variant, -1)}
                    className="p-1 rounded bg-slate-800 light:bg-slate-200 hover:text-cyan-300 cursor-pointer"
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    <Minus className="w-2.5 h-2.5" />
                  </button>
                  <span className="w-4 text-center font-bold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.variant, 1)}
                    className="p-1 rounded bg-slate-800 light:bg-slate-200 hover:text-cyan-300 cursor-pointer"
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    <Plus className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id, item.variant)}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <a
          href="/account/cart"
          className="mt-2 w-full py-1.5 px-3 rounded-lg bg-cyan-400/15 hover:bg-cyan-400 text-cyan-300 hover:text-slate-950 border border-cyan-500/40 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
        >
          <ShoppingBag className="w-3 h-3" />
          <span>{cartCount > 0 ? 'Open Cart (/account/cart)' : 'Open Cart'}</span>
        </a>
      </div>
    </div>
  );
};

/**
 * PROFILECONTAINER — the pill button state + dropdown host.
 */
export const ProfileContainer: React.FC = () => {
  const { labels } = profileConf;
  const { account } = useAccount();
  const cartCount = useCartStore((s) => s.items.reduce((acc, item) => acc + item.qty, 0));
  const member = account;
  const { playHover } = useAudioFeedback();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          playHover();
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={labels.profile}
        title={`${member.name} · ${member.plan}`}
        className={`flex items-center gap-2 pl-1 pr-1.5 h-9 rounded-full border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 hover:scale-[1.03] active:scale-95 ${
          open
            ? 'bg-cyan-950/60 border-cyan-400/60 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
            : 'bg-slate-900/80 border-slate-700 hover:border-cyan-500/50 hover:bg-slate-800'
        }`}
      >
        <ProfileIcon online={member.online} name={member.name} />
        <ProfileBadge name={member.name} plan={member.plan} />
        {cartCount > 0 && (
          <span
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-400/45 font-mono text-[10px] font-bold text-cyan-200"
            title={`${cartCount} item${cartCount === 1 ? '' : 's'} in cart`}
          >
            <ShoppingBag className="w-2.5 h-2.5" />
            <span>{cartCount}</span>
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-cyan-300' : ''
          }`}
        />
      </button>
      <ProfileDropdown open={open} account={member} />
    </div>
  );
};

/**
 * PROFILEPILL — public composition of the sign-in pill (mount point: header).
 */
export const ProfilePill: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={className}>
    <ProfileContainer />
  </div>
);

export default ProfilePill;
