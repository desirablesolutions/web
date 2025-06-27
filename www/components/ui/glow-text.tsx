'use client'

import { motion } from 'framer-motion'
import { cn } from '../../controllers/lib/utils'

interface GlowTextProps {
  children: React.ReactNode
  className?: string
  glowColor?: string
  isDark?: boolean
}

export function GlowText({ children, className, glowColor = 'lime', isDark = false }: GlowTextProps) {
  const glowMap = {
    lime: isDark 
      ? 'hover:text-emerald-400 hover:shadow-[0_0_25px_rgba(52,211,153,0.3)]'
      : 'hover:text-emerald-600 hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]',
    blue: isDark
      ? 'hover:text-blue-400 hover:shadow-[0_0_25px_rgba(96,165,250,0.3)]'
      : 'hover:text-blue-600 hover:shadow-[0_0_25px_rgba(37,99,235,0.3)]',
    purple: isDark
      ? 'hover:text-purple-400 hover:shadow-[0_0_25px_rgba(192,132,252,0.3)]'
      : 'hover:text-purple-600 hover:shadow-[0_0_25px_rgba(147,51,234,0.3)]'
  }

  return (
    <motion.span
      className={cn(
        "inline-block transition-all duration-300",
        glowMap[glowColor as keyof typeof glowMap],
        className
      )}
      whileHover={{ scale: 1.02 }}
    >
      {children}
    </motion.span>
  )
}

