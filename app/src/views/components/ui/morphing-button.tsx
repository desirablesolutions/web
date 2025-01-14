'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ReactNode, useEffect, useRef, useState } from 'react'
import { useTheme } from 'next-themes'

interface MorphingButtonProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  morphTo?: 'circle' | 'square' | 'diamond'
  glowColor?: string
  intensity?: number
}

export function MorphingButton({
  children,
  className = '',
  onClick,
  morphTo = 'circle',
  glowColor,
  intensity = 1
}: MorphingButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [isHovered, setIsHovered] = useState(false)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const scale = useMotionValue(1)

  const springConfig = {
    stiffness: 150,
    damping: 15,
    mass: 0.1
  }

  const mouseXSpring = useSpring(x, springConfig)
  const mouseYSpring = useSpring(y, springConfig)
  const scaleSpring = useSpring(scale, springConfig)

  const defaultGlowColor = isDark ? 'rgba(52, 211, 153, ' : 'rgba(16, 185, 129, '
  const activeGlowColor = glowColor || defaultGlowColor

  const rotateX = useTransform(mouseYSpring, [-50, 50], [10, -10])
  const rotateY = useTransform(mouseXSpring, [-50, 50], [-10, 10])

  const getMorphPath = () => {
    switch (morphTo) {
      case 'circle':
        return 'M 0 50 A 50 50 0 1 1 100 50 A 50 50 0 1 1 0 50'
      case 'square':
        return 'M 0 0 L 100 0 L 100 100 L 0 100 Z'
      case 'diamond':
        return 'M 50 0 L 100 50 L 50 100 L 0 50 Z'
      default:
        return ''
    }
  }

  useEffect(() => {
    const button = buttonRef.current
    if (!button) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = button.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const distanceX = e.clientX - centerX
      const distanceY = e.clientY - centerY

      x.set(distanceX * intensity)
      y.set(distanceY * intensity)
      scale.set(1.1)
    }

    const handleMouseEnter = () => {
      setIsHovered(true)
    }

    const handleMouseLeave = () => {
      setIsHovered(false)
      x.set(0)
      y.set(0)
      scale.set(1)
    }

    button.addEventListener('mousemove', handleMouseMove)
    button.addEventListener('mouseenter', handleMouseEnter)
    button.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      button.removeEventListener('mousemove', handleMouseMove)
      button.removeEventListener('mouseenter', handleMouseEnter)
      button.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [x, y, scale, intensity])

  return (
    <motion.button
      ref={buttonRef}
      className={`relative ${className}`}
      onClick={onClick}
      style={{
        x: mouseXSpring,
        y: mouseYSpring,
        scale: scaleSpring,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d'
      }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Morphing background */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{
          clipPath: isHovered
            ? `path('${getMorphPath()}')`
            : 'path("M 0 0 L 100 0 L 100 100 L 0 100 Z")'
        }}
        style={{
          background: `linear-gradient(45deg, ${activeGlowColor}0.3), ${activeGlowColor}0.1))`,
          filter: 'blur(10px)'
        }}
        transition={{
          duration: 0.5,
          ease: [0.4, 0, 0.2, 1]
        }}
      />

      {/* Particle effects */}
      {isHovered && (
        <motion.div
          className="absolute inset-0 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full"
              style={{
                background: activeGlowColor + '0.5)',
                left: Math.random() * 100 + '%',
                top: Math.random() * 100 + '%'
              }}
              animate={{
                y: [-20, 20],
                x: [-20, 20],
                scale: [0, 1, 0],
                opacity: [0, 1, 0]
              }}
              transition={{
                duration: Math.random() * 2 + 1,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
                delay: Math.random() * 2
              }}
            />
          ))}
        </motion.div>
      )}

      {/* Content */}
      <motion.div
        className="relative z-10"
        animate={{
          scale: isHovered ? 1.1 : 1,
          rotateZ: isHovered ? [0, 5, -5, 0] : 0
        }}
        transition={{
          duration: 0.5,
          ease: [0.4, 0, 0.2, 1]
        }}
      >
        {children}
      </motion.div>
    </motion.button>
  )
}

