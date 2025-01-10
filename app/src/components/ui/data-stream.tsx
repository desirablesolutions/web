'use client'

import { motion, useAnimation } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTheme } from '../theme-provider'

interface DataStreamProps {
  value: number
  duration?: number
  prefix?: string
  suffix?: string
  className?: string
}

export function DataStream({
  value,
  duration = 2,
  prefix = '',
  suffix = '',
  className = ''
}: DataStreamProps) {
  const controls = useAnimation()
  const [displayValue, setDisplayValue] = useState(0)
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const textColor = isDark ? 'text-emerald-400' : 'text-emerald-600'
  const glowColor = isDark 
    ? 'shadow-[0_0_15px_rgba(52,211,153,0.3)]'
    : 'shadow-[0_0_15px_rgba(16,185,129,0.3)]'

  useEffect(() => {
    let startTime = Date.now()
    let frame: number

    const animate = () => {
      const now = Date.now()
      const progress = Math.min((now - startTime) / (duration * 1000), 1)
      
      // Generate random numbers that converge to the target value
      const randomFactor = 1 - progress
      const current = Math.round(
        value * progress + (Math.random() - 0.5) * value * randomFactor
      )
      
      setDisplayValue(current)

      if (progress < 1) {
        frame = requestAnimationFrame(animate)
      } else {
        setDisplayValue(value)
      }
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return (
    <div className={`relative font-mono ${className}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`relative z-10 ${textColor}`}
      >
        {prefix}
        {displayValue.toLocaleString()}
        {suffix}
      </motion.div>
      <motion.div
        className={`
          absolute inset-0 blur-sm
          ${textColor} ${glowColor}
        `}
      >
        {prefix}
        {displayValue.toLocaleString()}
        {suffix}
      </motion.div>
      <motion.div
        className="absolute inset-0 opacity-50"
        style={{
          background: isDark
            ? 'linear-gradient(to right, rgba(52, 211, 153, 0.2), transparent)'
            : 'linear-gradient(to right, rgba(16, 185, 129, 0.2), transparent)'
        }}
      />
    </div>
  )
}

