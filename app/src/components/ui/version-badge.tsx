'use client'

import { motion } from 'framer-motion'
import { useTheme } from '../theme-provider'

interface VersionBadgeProps {
  version: string
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

export function VersionBadge({ 
  version, 
  position = 'top-right' 
}: VersionBadgeProps) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4'
  }

  return (
    <motion.div
      className={`absolute ${positionClasses[position]} z-10`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className={`
        px-2 py-1 rounded-full font-mono text-xs
        backdrop-blur-sm border
        ${isDark ? 'bg-neutral-900/50 border-neutral-800' : 'bg-white/50 border-neutral-200'}
      `}>
        <span className="text-emerald-400">v</span>
        <span className={isDark ? 'text-neutral-400' : 'text-neutral-600'}>
          {version}
        </span>
      </div>
    </motion.div>
  )
}

