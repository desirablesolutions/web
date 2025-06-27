'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useTheme } from '../theme-provider'

interface FloatingTextProps {
  children: string
  className?: string
  intensity?: number
  glowColor?: string
  delay?: number
}

export function FloatingText({
  children,
  className = '',
  intensity = 1,
  glowColor,
  delay = 0
}: FloatingTextProps) {
  const textRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const springConfig = { damping: 25, stiffness: 400, mass: 0.5 }
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), springConfig)
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), springConfig)
  const translateZ = useSpring(useTransform(y, [-0.5, 0.5], [20, -20]), springConfig)

  const defaultGlowColor = isDark ? 'rgba(52, 211, 153, ' : 'rgba(16, 185, 129, '
  const activeGlowColor = glowColor || defaultGlowColor

  useEffect(() => {
    const text = textRef.current
    if (!text) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = text.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const mouseX = e.clientX - centerX
      const mouseY = e.clientY - centerY

      x.set((mouseX / (rect.width / 2)) * intensity)
      y.set((mouseY / (rect.height / 2)) * intensity)
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [x, y, intensity])

  return (
    <motion.div
      ref={textRef}
      className={`relative inline-block ${className}`}
      style={{ perspective: 1000 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          translateZ,
          transformStyle: 'preserve-3d'
        }}
      >
        {/* Text shadow layers for depth */}
        <motion.div
          className="absolute inset-0"
          style={{
            filter: `blur(4px)`,
            transform: 'translateZ(-10px)',
            color: activeGlowColor + '0.3)'
          }}
        >
          {children}
        </motion.div>
        
        {/* Main text */}
        <motion.div
          className="relative"
          style={{
            textShadow: `0 0 20px ${activeGlowColor}0.5)`
          }}
        >
          {children}
        </motion.div>

        {/* Highlight layer */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(45deg, transparent, ${activeGlowColor}0.2), transparent)`,
            mixBlendMode: 'overlay'
          }}
        />
      </motion.div>
    </motion.div>
  )
}

