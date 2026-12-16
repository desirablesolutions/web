'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { soundFX } from '@/ui/agency/SoundEffects';

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export const BlurText: React.FC<BlurTextProps> = ({ text, className = '', delay = 0 }) => {
  const words = text.split(' ');
  return (
    <span className={`inline-flex flex-wrap justify-center gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <motion.span
            initial={{ opacity: 0, filter: 'blur(12px)', y: 18 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{
              duration: 0.65,
              delay: delay + idx * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? <span className="sr-only"> </span> : null}
        </React.Fragment>
      ))}
    </span>
  );
};

interface KineticHeadlineProps {
  text: string;
  className?: string;
}

export const KineticHeadline: React.FC<KineticHeadlineProps> = ({ text, className = '' }) => {
  const words = text.split(' ');
  return (
    <span className={`inline-flex flex-wrap justify-center gap-x-[0.28em] ${className}`}>
      {words.map((word, wIdx) => (
        <React.Fragment key={`${word}-${wIdx}`}>
          <span className="inline-flex overflow-hidden py-1">
            <motion.span
              initial={{ y: '105%', opacity: 0, letterSpacing: '0.16em' }}
              animate={{ y: '0%', opacity: 1, letterSpacing: '-0.02em' }}
              transition={{
                duration: 0.85,
                delay: wIdx * 0.085,
                ease: [0.16, 1, 0.3, 1],
              }}
              onMouseEnter={() => soundFX.pop(329.63 + wIdx * 45)}
              className="inline-block hover:text-[var(--ds-accent,#2563eb)] transition-colors duration-300"
            >
              {word}
            </motion.span>
          </span>
          {wIdx < words.length - 1 ? <span className="sr-only"> </span> : null}
        </React.Fragment>
      ))}
    </span>
  );
};

interface ShinyTextProps {
  text: string;
  className?: string;
}

export const ShinyText: React.FC<ShinyTextProps> = ({ text, className = '' }) => {
  return (
    <span
      className={`inline-block bg-[linear-gradient(110deg,currentColor_28%,var(--ds-accent,#2563eb)_48%,currentColor_68%)] bg-[length:220%_100%] bg-clip-text text-transparent animate-[ds-shine_4.5s_linear_infinite] ${className}`}
    >
      {text}
    </span>
  );
};

/** ReactBits-inspired DecryptedText scramble-reveal on hover/mount. */
export const DecryptedText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const [display, setDisplay] = useState(text);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789λ✦';

  const scramble = () => {
    let iter = 0;
    const id = setInterval(() => {
      setDisplay(
        text
          .split('')
          .map((ch, idx) => (ch === ' ' ? ' ' : idx < iter ? text[idx] : chars[Math.floor(Math.random() * chars.length)]))
          .join(''),
      );
      iter += 1.5;
      if (iter >= text.length) clearInterval(id);
    }, 24);
  };

  return (
    <span onMouseEnter={scramble} className={`inline-block ${className}`}>
      {display}
    </span>
  );
};

/** ReactBits-inspired TiltedCard with smooth spring hover lift & piano feedback. */
export const TiltedCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <motion.div
    whileHover={{ y: -4, scale: 1.01 }}
    whileTap={{ scale: 0.99 }}
    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
    onMouseEnter={() => soundFX.pop()}
    className={className}
  >
    {children}
  </motion.div>
);

/** ReactBits-inspired MagneticPill for interactive badges & tags. */
export const MagneticPill: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({
  children,
  className = '',
  onClick,
}) => (
  <motion.span
    whileHover={{ scale: 1.06, y: -1 }}
    whileTap={{ scale: 0.96 }}
    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
    onClick={() => {
      soundFX.piano();
      onClick?.();
    }}
    className={`inline-flex items-center ${className}`}
  >
    {children}
  </motion.span>
);

/** ReactBits-inspired CountUpStat for live agency metrics. */
export const CountUpStat: React.FC<{ value: string; label: string; className?: string }> = ({
  value,
  label,
  className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.45 }}
    className={`rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/75 light:bg-white p-4 ${className}`}
  >
    <div className="ds-display text-3xl text-[var(--ds-accent,#2563eb)]">
      <ShinyText text={value} />
    </div>
    <div className="ds-mono text-[10px] uppercase tracking-wider text-zinc-400 light:text-zinc-600 mt-1">
      {label}
    </div>
  </motion.div>
);

/** ReactBits-inspired GradientBorderCard with subtle animated accent ring. */
export const GradientBorderCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4 }}
    className={`p-[1px] rounded-2xl bg-gradient-to-br from-[var(--ds-accent,#2563eb)]/45 via-transparent to-zinc-500/25 ${className}`}
  >
    <div className="rounded-[15px] bg-zinc-950/90 light:bg-white/95 h-full w-full p-5">
      {children}
    </div>
  </motion.div>
);
