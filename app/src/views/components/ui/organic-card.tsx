'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { organicShapes } from '@/controllers/lib/theme'

interface OrganicCardProps {
  children: ReactNode
  className?: string
  variant?: 'primary' | 'secondary' | 'accent'
  shape?: keyof typeof organicShapes
  onClickEvent?: () => any, 
  hasHover?: boolean
}

export function OrganicCard({ 
  children, 
  className = '', 
  variant = 'primary',
  shape = 'blob1',
  hasHover = true,
  onClickEvent 
}: OrganicCardProps) {
  const variants = {
    primary: 'bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent',
    secondary: 'bg-gradient-to-br from-fuchsia-500/10 via-fuchsia-500/5 to-transparent',
    accent: 'bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent'
  }

  const glowVariants = {
    primary: 'shadow-[0_0_25px_rgba(52,211,153,0.1)]',
    secondary: 'shadow-[0_0_25px_rgba(232,121,249,0.1)]',
    accent: 'shadow-[0_0_25px_rgba(251,191,36,0.1)]'
  }

  return (
    <motion.div onClick={onClickEvent ? onClickEvent : () => console.log("No Event Supplied")}
      className={`
        relative overflow-hidden rounded-2xl backdrop-blur-sm
        border border-white/10 ${variants[variant]} ${glowVariants[variant]}
        ${hasHover ? 'hover:scale-[1.02] hover:shadow-lg' : ''}
        transition-all duration-300 ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-50"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path
          d={organicShapes[shape]}
          className={`
            fill-current ${variant === 'primary' ? 'text-emerald-500/10' : 
            variant === 'secondary' ? 'text-fuchsia-500/10' : 'text-amber-500/10'}
          `}
        />
      </svg>
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}

