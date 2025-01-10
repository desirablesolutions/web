'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ReactNode, useEffect, useRef, useState } from 'react'
import { useTheme } from '../theme-provider'

interface HolographicCardProps {
  children: ReactNode
  className?: string
  intensity?: number
  glowColor?: string
  depth?: number
}

export function HolographicCard({ 
  children, 
  className = '',
  intensity = 1,
  glowColor,
  depth = 20
}: HolographicCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [isHovered, setIsHovered] = useState(false)

  // Motion values for smooth transitions
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // Spring physics for natural movement
  const springConfig = { damping: 20, stiffness: 300, mass: 0.5 }
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [15, -15]), springConfig)
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-15, 15]), springConfig)

  // Parallax effect for depth
  const layers = 3
  const layerDepth = depth / layers

  // Dynamic glow effect
  const glowX = useTransform(mouseX, [-100, 100], ['100%', '0%'])
  const glowY = useTransform(mouseY, [-100, 100], ['100%', '0%'])
  const glowOpacity = useSpring(useTransform(
    mouseX,
    [-100, 0, 100],
    [0.2, 0.5, 0.2]
  ), springConfig)

  const defaultGlowColor = isDark ? 'rgba(52, 211, 153, ' : 'rgba(16, 185, 129, '
  const activeGlowColor = glowColor || defaultGlowColor

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const mouseX = e.clientX - centerX
      const mouseY = e.clientY - centerY

      // Normalize coordinates
      const normalizedX = (mouseX / (rect.width / 2)) * intensity
      const normalizedY = (mouseY / (rect.height / 2)) * intensity

      x.set(normalizedX)
      y.set(normalizedY)
      mouseX.set(mouseX)
      mouseY.set(mouseY)
    }

    card.addEventListener('mousemove', handleMouseMove)
    card.addEventListener('mouseenter', () => setIsHovered(true))
    card.addEventListener('mouseleave', () => setIsHovered(false))

    return () => {
      card.removeEventListener('mousemove', handleMouseMove)
      card.removeEventListener('mouseenter', () => setIsHovered(true))
      card.removeEventListener('mouseleave', () => setIsHovered(false))
    }
  }, [x, y, mouseX, mouseY, intensity])

  return (
    <motion.div
      ref={cardRef}
      className={`relative ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        rotateX,
        rotateY
      }}
      whileHover={{ scale: 1.02 }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
        mouseX.set(0)
        mouseY.set(0)
      }}
    >
      {/* Glow effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl"
        style={{
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, ${activeGlowColor}${glowOpacity.get()}), transparent 70%)`,
          opacity: isHovered ? 1 : 0.5,
          transition: 'opacity 0.3s ease'
        }}
      />

      {/* Card layers for depth effect */}
      {Array.from({ length: layers }).map((_, i) => (
        <motion.div
          key={i}
          className={`
            absolute inset-0 rounded-2xl backdrop-blur-sm border
            ${isDark 
              ? 'bg-neutral-900/50 border-neutral-800' 
              : 'bg-white/50 border-neutral-200'
            }
          `}
          style={{
            transform: `translateZ(${-layerDepth * i}px)`,
            opacity: 1 - (i * 0.2)
          }}
        />
      ))}

      {/* Content layer */}
      <motion.div
        className={`
          relative rounded-2xl backdrop-blur-sm border z-10
          ${isDark 
            ? 'bg-neutral-900/50 border-neutral-800' 
            : 'bg-white/50 border-neutral-200'
          }
        `}
        style={{
          transform: `translateZ(${depth}px)`
        }}
      >
        <motion.div
          className="absolute inset-0 rounded-2xl opacity-50"
          style={{
            background: isDark
              ? 'linear-gradient(to right, rgba(52, 211, 153, 0.1), transparent)'
              : 'linear-gradient(to right, rgba(16, 185, 129, 0.1), transparent)',
            maskImage: 'linear-gradient(to right, transparent, black)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black)'
          }}
        />
        {children}
      </motion.div>

      {/* Interactive particles */}
      {isHovered && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-emerald-400/30"
              initial={{
                x: Math.random() * 100 + '%',
                y: Math.random() * 100 + '%',
                scale: 0
              }}
              animate={{
                x: Math.random() * 100 + '%',
                y: Math.random() * 100 + '%',
                scale: Math.random() * 2 + 1
              }}
              transition={{
                duration: Math.random() * 2 + 1,
                repeat: Infinity,
                repeatType: 'reverse'
              }}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}

