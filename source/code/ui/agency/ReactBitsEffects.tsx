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
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(10px)', y: 14 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.55,
            delay: delay + idx * 0.055,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

interface ShinyTextProps {
  text: string;
  className?: string;
}

/** ReactBits-inspired metallic gold/bone shimmer text for high-value pricing & badges. */
export const ShinyText: React.FC<ShinyTextProps> = ({ text, className = '' }) => {
  return (
    <span
      className={`inline-block bg-[linear-gradient(110deg,#f1ead9_30%,#ffc21a_48%,#f1ead9_65%)] bg-[length:220%_100%] bg-clip-text text-transparent animate-[ds-shine_4.5s_linear_infinite] ${className}`}
    >
      {text}
    </span>
  );
};
