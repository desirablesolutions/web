import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Mail,
  Share2,
} from 'lucide-react';
import { mergeClasses } from '@/utils/styles';

export interface ShareDropdownProps {
  title: string;
  text?: string;
  /** Optional relative path (e.g. `/merch/eversion-tee`) or full URL. Defaults to current page URL. */
  path?: string;
  label?: string;
  align?: 'left' | 'right';
  className?: string;
}

function resolveShareUrl(path?: string): string {
  if (typeof window === 'undefined') {
    const base = 'https://logos.whoisarepo.space';
    if (!path) return base;
    return path.startsWith('http') ? path : `${base}${path.startsWith('/') ? path : `/${path}`}`;
  }
  if (!path) return window.location.href;
  if (path.startsWith('http')) return path;
  return `${window.location.origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export const ShareDropdown: React.FC<ShareDropdownProps> = ({
  title,
  text,
  path,
  label = 'Share',
  align = 'right',
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const btn = btnRef.current;
      if (!btn || typeof window === 'undefined') return;
      const rect = btn.getBoundingClientRect();
      const menuWidth = 208; // w-52
      const estimatedHeight = 360;
      const pad = 12;

      const preferredLeft = align === 'right' ? rect.right - menuWidth : rect.left;
      const clampedLeft = Math.max(pad, Math.min(window.innerWidth - menuWidth - pad, preferredLeft));

      const spaceBelow = window.innerHeight - rect.bottom - pad;
      const spaceAbove = rect.top - pad;
      const openUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

      if (openUp) {
        setMenuStyle({
          position: 'fixed',
          left: `${clampedLeft}px`,
          bottom: `${Math.max(pad, window.innerHeight - rect.top + 8)}px`,
          maxHeight: `${Math.max(160, spaceAbove - 8)}px`,
        });
      } else {
        setMenuStyle({
          position: 'fixed',
          left: `${clampedLeft}px`,
          top: `${Math.min(window.innerHeight - pad - 160, rect.bottom + 8)}px`,
          maxHeight: `${Math.max(160, spaceBelow - 8)}px`,
        });
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, align]);

  const url = resolveShareUrl(path);
  const shareText = text ? `${title} — ${text}` : title;
  const encUrl = encodeURIComponent(url);
  const encTitle = encodeURIComponent(title);
  const encText = encodeURIComponent(shareText);

  const channels = [
    {
      id: 'x',
      label: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`,
    },
    {
      id: 'bluesky',
      label: 'Bluesky',
      href: `https://bsky.app/intent/compose?text=${encodeURIComponent(`${shareText} ${url}`)}`,
    },
    {
      id: 'mastodon',
      label: 'Mastodon',
      href: `https://mastodonshare.com/?text=${encText}&url=${encUrl}`,
    },
    {
      id: 'reddit',
      label: 'Reddit',
      href: `https://www.reddit.com/submit?url=${encUrl}&title=${encTitle}`,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`,
    },
    {
      id: 'hn',
      label: 'Hacker News',
      href: `https://news.ycombinator.com/submitlink?u=${encUrl}&t=${encTitle}`,
    },
    {
      id: 'email',
      label: 'Email',
      href: `mailto:?subject=${encTitle}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`,
    },
  ];

  const handleCopy = () => {
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text: shareText, url });
      setOpen(false);
    } catch {}
  };

  return (
    <div ref={wrapRef} className={mergeClasses('relative inline-block text-left', className)}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Share ${title}`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full surface border border-cyan-500/35 hover:border-cyan-400 text-slate-200 hover:text-cyan-300 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
      >
        <Share2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span>{label}</span>
        <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Share options"
          style={menuStyle}
          className="w-52 overflow-y-auto rounded-2xl surface backdrop-blur-2xl border border-cyan-500/35 light:border-slate-300 shadow-[0_16px_42px_rgba(0,0,0,0.6)] light:shadow-[0_16px_40px_rgba(15,23,42,0.16)] p-1.5 z-[999] font-mono text-xs"
        >
          <div className="px-2.5 py-1.5 text-[9px] uppercase tracking-widest text-slate-400 border-b border-slate-800/70 mb-1">
            Share to Social
          </div>

          {channels.map((ch) => (
            <a
              key={ch.id}
              role="menuitem"
              href={ch.href}
              target={ch.id === 'email' ? undefined : '_blank'}
              rel={ch.id === 'email' ? undefined : 'noopener noreferrer'}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-slate-200 hover:bg-slate-800/70 hover:text-cyan-300 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                {ch.id === 'email' ? <Mail className="w-3.5 h-3.5 text-cyan-400" /> : <ExternalLink className="w-3 h-3 text-cyan-400/80" />}
                <span>{ch.label}</span>
              </span>
            </a>
          ))}

          <div className="my-1 border-t border-slate-800/70" />

          <button
            type="button"
            role="menuitem"
            onClick={handleCopy}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-slate-200 hover:bg-slate-800/70 hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
            </span>
          </button>

          {canNativeShare && (
            <button
              type="button"
              role="menuitem"
              onClick={handleNativeShare}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-cyan-300 hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Share2 className="w-3.5 h-3.5" />
                <span>Device Share…</span>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ShareDropdown;
