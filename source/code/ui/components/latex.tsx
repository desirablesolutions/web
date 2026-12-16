import React, { useMemo } from 'react';
import katex from 'katex';

export interface LatexProps {
  /** LaTeX math expression to render via KaTeX. */
  math: string;
  /** Display mode (centered block) vs inline mode. */
  display?: boolean;
  /** Optional caption or semantic label shown above the equation. */
  label?: string;
  className?: string;
}

/**
 * High-quality KaTeX LaTeX renderer designed mobile-first.
 * Enforces single-line inline equation integrity (`whitespace-nowrap`) with
 * smooth horizontal scroll only when the viewport container is narrower than the formula.
 */
export const Latex: React.FC<LatexProps> = ({
  math,
  display = true,
  label,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return math;
    }
  }, [math, display]);

  if (!display) {
    return (
      <span
        className={`inline-block whitespace-nowrap align-middle text-cyan-200 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300/90">
          {label}
        </div>
      )}
      <div className="w-full overflow-x-auto py-3 px-4 rounded-2xl bg-slate-950/85 border border-cyan-500/25 shadow-inner">
        <div
          className="inline-block min-w-full text-center whitespace-nowrap text-base sm:text-xl md:text-2xl text-cyan-100 leading-relaxed [&_.katex-display]:!my-0 [&_.katex]:!whitespace-nowrap"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
};

export default Latex;
