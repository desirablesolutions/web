'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { useTheme } from 'next-themes'

interface NeumorphicCardProps {
  children: ReactNode
  className?: string
}

export function NeumorphicCard({ children, className = '' }: NeumorphicCardProps) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const cardBg = isDark ? 'bg-neutral-900/5' : 'bg-white/5'
  const borderColor = isDark ? 'border-white/10' : 'border-black/10'
  const gradientFrom = isDark ? 'from-white/10' : 'from-black/10'

  return (
    <motion.div
      className={`relative backdrop-blur-lg ${cardBg} rounded-2xl ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.4 }}
    >
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-b ${gradientFrom} to-transparent`} />
      <div className={`absolute inset-0 rounded-2xl border ${borderColor}`} />
      <div className="relative">{children}</div>
    </motion.div>
  )
}

