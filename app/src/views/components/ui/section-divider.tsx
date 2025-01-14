'use client'

import { motion } from 'framer-motion'
import { clipPaths } from '@/controllers/lib/theme'

interface SectionDividerProps {
  type?: keyof typeof clipPaths
  className?: string
  invert?: boolean
}

export function SectionDivider({ 
  type = 'wave',
  className = '',
  invert = false
}: SectionDividerProps) {
  return (
    <div 
      className={`absolute ${invert ? 'bottom-0' : 'top-0'} left-0 w-full h-24 pointer-events-none ${className}`}
      style={{
        transform: invert ? 'rotate(180deg)' : undefined
      }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <motion.path
          d={clipPaths[type]}
          fill="currentColor"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
      </svg>
    </div>
  )
}

