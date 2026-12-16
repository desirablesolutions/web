import React, { useEffect, useRef, useState } from 'react';
import { Globe } from 'lucide-react';
import { i18n } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import { useTelemetryStore } from '@/stores/telemetry';
import { useAudioFeedback } from '@/hooks/useAudioFeedback';

export interface LanguageSwitcherProps {
  className?: string;
}

/** Dropdown language picker driven by i18n.toml; selecting a language re-renders every localised conf. */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ className }) => {
  const labels = useConf('i18n');
  const { locale, setLocale } = useTelemetryStore();
  const { playHover, playChirp } = useAudioFeedback();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const switchLocale = (code: string) => {
    if (code === locale) {
      setOpen(false);
      return;
    }
    const root = document.documentElement;
    root.removeAttribute('data-locale-transition');
    // Force reflow so rapid consecutive switches replay the text-only fade cleanly
    void root.offsetWidth;
    root.setAttribute('data-locale-transition', 'true');
    playChirp();
    setOpen(false);
    window.setTimeout(() => {
      setLocale(code);
    }, 110);
    window.setTimeout(() => {
      root.removeAttribute('data-locale-transition');
    }, 360);
  };

  return (
    <div className={className} ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          playHover();
        }}
        className="p-2 sm:p-2.5 rounded-full border border-cyan-500/30 bg-slate-900/80 hover:bg-slate-800 hover:border-cyan-400 hover:scale-110 active:scale-95 transition-all shadow-xs cursor-pointer flex items-center gap-1.5 min-w-[36px] min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 text-cyan-300 font-mono text-[11px]"
        title={labels.buttonTitle}
        aria-label={`${labels.buttonTitle}: ${locale}`}
        aria-expanded={open}
      >
        <Globe className="w-4 h-4 text-cyan-400" />
        <span className="hidden lg:inline uppercase font-bold tracking-wider">{locale}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 p-3 rounded-2xl dark:bg-slate-950 light:!bg-white text-slate-100 light:text-slate-900 border border-cyan-500/40 light:border-slate-300 shadow-[0_16px_48px_rgba(0,0,0,0.65)] light:shadow-[0_16px_48px_rgba(15,23,42,0.18)] z-plate flex flex-col gap-2 font-mono text-xs animate-[fadeIn_0.15s_ease-out]">
          <div className="text-[10px] uppercase tracking-widest text-slate-400 light:text-slate-600 mb-1 flex items-center gap-1">
            <Globe className="w-3 h-3 text-cyan-400 light:text-cyan-700" />
            {labels.menuTitle}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {i18n.languages.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => switchLocale(l.code)}
                className={`px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer text-xs ${
                  locale === l.code
                    ? 'dark:bg-cyan-500/20 light:!bg-cyan-100 text-cyan-300 light:text-cyan-900 font-bold border border-cyan-500/40 light:border-cyan-400'
                    : 'dark:bg-slate-900 light:!bg-slate-100 text-slate-300 light:text-slate-800 hover:text-white light:hover:text-slate-950 border border-slate-800 light:border-slate-200'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
