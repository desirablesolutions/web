import React, { useEffect, useState } from 'react';
import {
  Apple,
  Smartphone,
  Monitor,
  Terminal,
  Globe,
  Cpu,
  ExternalLink,
  Bell,
  Trees,
} from 'lucide-react';
import { site } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import { asset } from '@/utils/assets';
import { useNewsletter } from '@/hooks/useNewsletter';
import { useHolidayStore } from '@/stores/holiday';
import { mergeClasses } from '@/utils/styles';

export const Footer: React.FC = () => {
  const footer = useConf('footer');
  const { downloads } = footer;
  const [timeStr, setTimeStr] = useState<string>('');
  const { subscribe, loading: newsletterLoading, status: newsletterStatus } = useNewsletter();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const { holiday, toggleHoliday, hydrateHoliday } = useHolidayStore();

  useEffect(() => {
    hydrateHoliday();
  }, [hydrateHoliday]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const mins = String(now.getUTCMinutes()).padStart(2, '0');
      setTimeStr(`${hours}:${mins} UTC`);
    };

    updateClock();
    // Align to the exact next minute boundary, then tick once per minute (zero 1s churn)
    const msUntilNextMinute = (60 - new Date().getSeconds()) * 1000;
    let minuteInterval: ReturnType<typeof setInterval> | undefined;
    const alignTimeout = setTimeout(() => {
      updateClock();
      minuteInterval = setInterval(updateClock, 60_000);
    }, msUntilNextMinute);

    return () => {
      clearTimeout(alignTimeout);
      if (minuteInterval) clearInterval(minuteInterval);
    };
  }, []);

  const handleDownloadAlert = (platformId: string) => {
    const platform = downloads.find((d) => d.id === platformId);
    if (platform) {
      alert(platform.alertMessage);
    }
  };

  const getPlatformIcon = (id: string) => {
    switch (id) {
      case 'linux':
        return <Terminal className="w-3.5 h-3.5 text-amber-400" />;
      case 'windows':
        return <Monitor className="w-3.5 h-3.5 text-sky-400" />;
      case 'mac':
        return <Apple className="w-3.5 h-3.5 text-slate-200" />;
      case 'web':
        return <Globe className="w-3.5 h-3.5 text-cyan-400" />;
      case 'iot':
        return <Cpu className="w-3.5 h-3.5 text-purple-400" />;
      case 'ios':
        return <Apple className="w-3.5 h-3.5 text-rose-300" />;
      case 'android':
        return <Smartphone className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Cpu className="w-3.5 h-3.5" />;
    }
  };

  return (
    <footer
      id="footer"
      className={mergeClasses(
        'relative overflow-hidden z-20 group/footer',
        footer.styles.container,
        footer.styles.outer,
      )}
    >
      {/* Translucent Gradient Backdrop allowing Galaxy Space to shine through */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
        <div className={footer.styles.gradientBackdrop} />
      </div>

      {/* Background Glow */}
      <div className={footer.styles.glowEffect} />

      {/* Main Footer Container */}
      <div className={mergeClasses('relative z-10', footer.styles.inner ?? 'max-w-7xl mx-auto px-4 sm:px-6')}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-slate-800/80">
          {/* Brand & Purpose (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Brand lockup: static triquetra mark + title + Operating Synthome Tooltip */}
            <div className="flex flex-col gap-2">
              <a
                href="/"
                className="group/brand inline-flex items-center gap-3 sm:gap-4 w-fit max-w-full
                           opacity-90 hover:opacity-100 focus-visible:opacity-100
                           transition-opacity duration-300 ease-out cursor-pointer"
              >
                <span
                  className="relative shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl
                             bg-cyan-950/70 border border-cyan-500/40 p-1.5 flex items-center justify-center
                             shadow-[0_0_15px_rgba(56,189,248,0.3)]
                             group-hover/brand:border-amber-400/70
                             group-hover/brand:shadow-[0_0_26px_rgba(251,191,36,0.45)]
                             group-hover/brand:scale-105
                             transition-all duration-500 ease-out"
                >
                  <img
                    src={asset('logo')}
                    alt="LOGOS Triquetra"
                    aria-hidden="true"
                    className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                  />
                </span>

                <span
                  className="font-['Cinzel',serif] font-black tracking-wider text-slate-100 whitespace-nowrap
                             text-2xl sm:text-3xl leading-none"
                >
                  {footer.brand.name}
                </span>
              </a>

              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-400/90 pl-1">
                {site.organization}
              </span>
            </div>

            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider leading-relaxed max-w-md">
              {footer.brand.description}
            </p>

            {/* Live Interactive App Demo Button — Simple "APP" with Triquetra Logo */}
            <div className="pt-1">
              <a
                href={site.social.sameAs[0] ?? 'https://logos.whoisarepo.space'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(56,189,248,0.35)] hover:shadow-[0_0_28px_rgba(56,189,248,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
                title="Launch LOGOS Sovereign App (logos.whoisarepo.space)"
              >
                <img
                  src={asset('logo')}
                  alt=""
                  aria-hidden="true"
                  className="w-4 h-4 object-contain filter drop-shadow"
                />
                <span>APP</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
              </a>
            </div>

            {/* Download Options — Max Row Length 4 Grid with Wrap-Around */}
            <div className="pt-2">
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-2 font-semibold">
                Available Downloads & Targets
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 max-w-lg gap-2">
                {footer.downloads.map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => handleDownloadAlert(platform.id)}
                    className="flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-all cursor-pointer hover:scale-105 active:scale-95"
                    title={`Download for ${platform.label}`}
                  >
                    {getPlatformIcon(platform.id)}
                    <span className="font-bold">{platform.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Newsletter & Kernel Dispatches Form */}
            <div className="pt-3 max-w-lg">
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-2 font-semibold">
                Subscribe to Kernel Dispatches
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (newsletterEmail) {
                    await subscribe(newsletterEmail);
                    setNewsletterEmail('');
                  }
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="architect@domain.space"
                  required
                  aria-label="Email address for kernel dispatches"
                  className="flex-1 px-3.5 py-2 rounded-xl surface border border-slate-800 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  disabled={newsletterLoading}
                  className="px-4 py-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-900/60 hover:border-cyan-400 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  {newsletterLoading ? 'Transmitting...' : 'Join'}
                </button>
              </form>
              {newsletterStatus.message && (
                <p className={`mt-2 text-[11px] font-mono ${newsletterStatus.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {newsletterStatus.message}
                </p>
              )}
            </div>
          </div>

          {/* Links Columns (7 cols -> 5 structured link columns including ORGANIZATION) */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 font-mono text-xs">
            {footer.columns.map((column) => (
              <div key={column.title}>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-3 font-semibold">
                  {column.title}
                </div>
                <ul className="space-y-2 text-slate-400">
                  {[...column.links]
                    .sort((a, b) => a.label.localeCompare(b.label))
                    .map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target={link.isExternal ? '_blank' : undefined}
                        rel={link.isExternal ? 'noopener noreferrer' : undefined}
                        className={`inline-block py-1 transition-colors ${
                          link.isSpecial
                            ? link.href.includes('gofundme')
                              ? 'text-amber-400 hover:text-amber-300'
                              : 'text-rose-400 hover:text-rose-300'
                            : 'hover:text-cyan-300'
                        }`}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Social Icons & Copyright Strip with Live Telemetry Clock */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <span>{footer.legal.copyright}</span>
            <span className="hidden sm:inline text-slate-700">•</span>
            <div className="flex flex-wrap items-center justify-center gap-2 text-cyan-400/80">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>LOGOS SYNTHOME ACTIVE</span>
              <span className="text-slate-700">|</span>
              <a
                href="/updates"
                title={`Track site updates (${site.machVersion ?? 'M1-v0.0.5'})`}
                className="px-2 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/40 text-purple-300 hover:border-purple-400 hover:text-purple-200 font-bold tracking-wider transition-colors"
              >
                {site.machVersion ?? 'M1-v0.0.5'}
              </a>
              <span className="text-slate-700">|</span>
              <span
                suppressHydrationWarning
                className="px-2 py-0.5 rounded-md bg-slate-900/80 border border-cyan-500/30 text-cyan-300 font-bold tracking-wider font-mono min-w-[82px] text-center inline-block"
              >
                {timeStr || '--:-- UTC'}
              </span>
            </div>
          </div>

          {/* Extended Social Links */}
          <div className="flex items-center gap-3 text-slate-400">
            <a
              href={site.social.twitter}
              target="_blank"
              rel="noreferrer"
              aria-label="X (Twitter)"
              className="p-2 min-w-[32px] min-h-[32px] flex items-center justify-center hover:text-cyan-400 transition-colors"
              title="X / Twitter @logos_os"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href={site.social.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="p-2 min-w-[32px] min-h-[32px] flex items-center justify-center hover:text-cyan-400 transition-colors"
              title="GitHub @logos-os"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
            <a
              href={site.social.discord}
              target="_blank"
              rel="noreferrer"
              aria-label="Discord"
              className="p-2 min-w-[32px] min-h-[32px] flex items-center justify-center hover:text-cyan-400 transition-colors"
              title="Discord Community"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.894.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
              </svg>
            </a>
            <a
              href={site.social.sameAs.find((u) => u.includes('youtube')) ?? 'https://youtube.com/@logos-os'}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="p-2 min-w-[32px] min-h-[32px] flex items-center justify-center hover:text-cyan-400 transition-colors"
              title="YouTube @logos-os"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
            <a
              href={site.social.donation}
              target="_blank"
              rel="noreferrer"
              aria-label="GoFundMe"
              className="p-2 min-w-[32px] min-h-[32px] flex items-center justify-center hover:text-rose-400 transition-colors"
              title="GoFundMe Healthcare Covenant"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Monumental LOGOS watermark in Clean Architectural Cinzel */}
        <div className={footer.styles.watermarkContainer}>
          <div
            className="relative z-1 font-['Cinzel',serif] font-black tracking-tighter uppercase
                       text-[clamp(3.5rem,19vw,17rem)] leading-[1.15] whitespace-nowrap
                       text-slate-700/40 group-hover/footer:text-slate-600/60
                       transition-colors duration-700 ease-out select-none"
          >
            {footer.brand.watermarkText}
          </div>
        </div>

        {/* Holiday Mode Toggle — sits delicately below all footer content */}
        <div className="pt-4 pb-2 flex items-center justify-center">
          <button
            type="button"
            onClick={toggleHoliday}
            aria-pressed={holiday}
            title="Toggle subtle Christmas holiday ornaments & sleigh-bell click chimes"
            className={mergeClasses(
              'inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider border transition-all cursor-pointer active:scale-95',
              holiday
                ? 'bg-emerald-950/75 border-emerald-400/60 text-emerald-200 shadow-[0_0_20px_rgba(22,163,74,0.35)] hover:border-amber-300'
                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-emerald-300 hover:border-emerald-500/40',
            )}
          >
            {holiday ? (
              <Bell className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            ) : (
              <Trees className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" />
            )}
            <span>{holiday ? 'Holiday Mode: Active' : 'Holiday Mode'}</span>
            {holiday && (
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
