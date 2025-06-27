'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { SectionDivider } from './section-divider'
import { clipPaths } from '../../controllers/lib/theme'

interface GradientSectionProps {
  children: ReactNode
  className?: string
  variant?: 'primary' | 'secondary' | 'accent'
  dividerType?: keyof typeof clipPaths
  hasDivider?: boolean
}

export function GradientSection({
  children,
  className = 'bg-black',
  variant = 'primary',
  dividerType = 'wave',
  hasDivider = true
}: GradientSectionProps) {
  const gradientVariants = {
    primary: 'bg-gradient-to-b from-emerald-500/10 via-transparent to-emerald-500/5',
    secondary: 'bg-gradient-to-b from-fuchsia-500/10 via-transparent to-fuchsia-500/5',
    accent: 'bg-gradient-to-b from-amber-500/10 via-transparent to-amber-500/5'
  }

  return (
    <section className={`relative ${className}`}>
      {hasDivider && (
        <SectionDivider 
          type={dividerType} 
          className={variant === 'primary' ? 'text-emerald-500/10' : 
            variant === 'secondary' ? 'text-fuchsia-500/10' : 'text-amber-500/10'}
        />
      )}
      <motion.div
        className={`relative z-10 ${gradientVariants[variant]}`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        {children}
      </motion.div>
      {hasDivider && (
        <SectionDivider 
          type={dividerType} 
          invert 
          className={variant === 'primary' ? 'text-emerald-500/10' : 
            variant === 'secondary' ? 'text-fuchsia-500/10' : 'text-amber-500/10'}
        />
      )}
    </section>
  )
}

