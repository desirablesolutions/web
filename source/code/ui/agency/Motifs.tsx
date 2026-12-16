import React, { useRef, useState } from 'react';

const TRI_COLORS = ['#ec1c40', '#ffc21a', '#16c7a8', '#2a45ff', '#f1ead9'];

export const BuntingDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`w-full overflow-hidden py-1 select-none ${className}`} aria-hidden="true">
    <svg viewBox="0 0 1200 18" preserveAspectRatio="none" className="w-full h-4">
      {Array.from({ length: 48 }).map((_, i) => (
        <polygon
          key={i}
          points={`${i * 25},0 ${i * 25 + 12.5},16 ${i * 25 + 25},0`}
          fill={TRI_COLORS[i % TRI_COLORS.length]}
          opacity="0.9"
        />
      ))}
    </svg>
  </div>
);

export const VeveRosette: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#ffc21a', size = 220, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 200 200"
    fill="none"
    className={`pointer-events-none select-none ds-spin-slow ${className}`}
    aria-hidden="true"
  >
    <circle cx="100" cy="100" r="88" stroke={color} strokeWidth="1.2" strokeDasharray="4 6" />
    <circle cx="100" cy="100" r="56" stroke={color} strokeWidth="1" />
    {Array.from({ length: 12 }).map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x2 = 100 + Math.cos(angle) * 88;
      const y2 = 100 + Math.sin(angle) * 88;
      return (
        <g key={i}>
          <line x1="100" y1="100" x2={x2} y2={y2} stroke={color} strokeWidth="0.9" />
          <circle cx={x2} cy={y2} r="3" fill={color} />
        </g>
      );
    })}
    <polygon points="100,26 112,88 174,100 112,112 100,174 88,112 26,100 88,88" stroke={color} strokeWidth="1.2" fill="none" />
  </svg>
);

export const SpotlightCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}> = ({ children, className = '', spotlightColor = 'rgba(255, 194, 26, 0.14)' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden transition-transform duration-300 hover:-translate-y-1 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
