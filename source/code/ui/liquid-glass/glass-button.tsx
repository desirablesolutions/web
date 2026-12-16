'use client';

import { Children, cloneElement, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react';
import type { GlassTempo } from './engine';
import { GlassLayer, GlassSwap, type GlassMaterial, type GlassOptics } from './glass-layer';

export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export type GlassButtonProps = {
  children?: ReactNode;
  icon?: ReactNode;
  material?: GlassMaterial;
  size?: GlassButtonSize;
  tempo?: GlassTempo;
  pull?: boolean;
  optics?: GlassOptics;
  asChild?: boolean;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

const SIZES: Record<GlassButtonSize, string> = {
  sm: 'h-9 px-4 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  xl: 'h-14 px-7 text-base gap-2.5',
};

const FALLBACK: Record<GlassMaterial, string> = {
  clear:
    'border border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/15',
  tinted:
    'border border-white/20 backdrop-blur-md',
};

export function GlassButton({
  children,
  icon,
  material = 'clear',
  size = 'md',
  tempo,
  pull = true,
  optics,
  asChild = false,
  type = 'button',
  className = '',
  ...rest
}: GlassButtonProps) {
  const classes = `inline-flex items-center justify-center rounded-full font-medium transition-transform active:scale-[0.98] cursor-pointer ${SIZES[size]} ${FALLBACK[material]} ${className}`;

  const content = (
    <>
      <GlassLayer material={material} pull={pull} optics={optics} />
      <GlassSwap className="inline-flex items-center gap-2">
        {icon}
        {children}
      </GlassSwap>
    </>
  );

  if (asChild) {
    const child = Children.only(children) as ReactElement<Record<string, unknown>>;
    return cloneElement(
      child,
      {
        ...rest,
        'data-glass-host': '',
        'data-glass-tempo': tempo,
        className: `${classes} ${String(child.props.className ?? '')}`,
      },
      <>
        <GlassLayer material={material} pull={pull} optics={optics} />
        {child.props.children as ReactNode}
      </>,
    );
  }

  return (
    <button
      data-glass-host=""
      data-glass-tempo={tempo}
      type={type}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
}
