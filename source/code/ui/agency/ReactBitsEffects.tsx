'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
}

/** ReactBits-inspired BlurText reveal for tall serif headlines. */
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

/**
 * Advanced tall-serif kinetic curtain + letter-spacing settle animation
 * inspired by luxury broadsheet mastheads.
 */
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
              className="inline-block hover:text-[#ffc21a] transition-colors duration-300"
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

/** Metallic gold/bone shimmer text for high-value pricing & broadsheet banners. */
export const ShinyText: React.FC<ShinyTextProps> = ({ text, className = '' }) => {
  return (
    <span
      className={`inline-block bg-[linear-gradient(110deg,#f1ead9_28%,#ffc21a_48%,#f1ead9_68%)] bg-[length:220%_100%] bg-clip-text text-transparent animate-[ds-shine_4.5s_linear_infinite] ${className}`}
    >
      {text}
    </span>
  );
};
