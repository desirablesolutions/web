'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ReactNode, useEffect, useRef } from 'react'
import { useTheme } from 'next-themes'

interface MagneticButtonProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  intensity?: number
  glowColor?: string
}

export function MagneticButton({ 
  children, 
  className = '', 
  onClick,
  intensity = 1,
  glowColor
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const scale = useMotionValue(1)

  // Enhanced spring physics for more natural movement
  const springConfig = {
    stiffness: 150,
    damping: 15,
    mass: 0.1
  }

  const mouseXSpring = useSpring(x, springConfig)
  const mouseYSpring = useSpring(y, springConfig)
  const scaleSpring = useSpring(scale, {
    ...springConfig,
    stiffness: 200,
    damping: 20
  })

  const defaultGlowColor = isDark ? 'rgba(52, 211, 153, ' : 'rgba(16, 185, 129, '
  const activeGlowColor = glowColor || defaultGlowColor

  // Transform for rotation effect
  const rotateX = useTransform(mouseYSpring, [-50, 50], [10, -10])
  const rotateY = useTransform(mouseXSpring, [-50, 50], [-10, 10])

  useEffect(() => {
    const button = buttonRef.current
    if (!button) return

    let rect = button.getBoundingClientRect()
    let timeoutId: NodeJS.Timeout

    const handleMouseMove = (e: MouseEvent) => {
      if (!button) return
      
      rect = button.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const distanceX = e.clientX - centerX
      const distanceY = e.clientY - centerY
      const distance = Math.sqrt(distanceX ** 2 + distanceY ** 2)
      const maxDistance = Math.max(rect.width, rect.height) / 2
      const magnetStrength = Math.min(distance / maxDistance, 1)

      x.set(distanceX * intensity * magnetStrength)
      y.set(distanceY * intensity * magnetStrength)
      scale.set(1.1)
    }

    const handleMouseLeave = () => {
      timeoutId = setTimeout(() => {
        x.set(0)
        y.set(0)
        scale.set(1)
      }, 100)
    }

    const handleMouseEnter = () => {
      clearTimeout(timeoutId)
    }

    button.addEventListener('mousemove', handleMouseMove)
    button.addEventListener('mouseleave', handleMouseLeave)
    button.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      button.removeEventListener('mousemove', handleMouseMove)
      button.removeEventListener('mouseleave', handleMouseLeave)
      button.removeEventListener('mouseenter', handleMouseEnter)
      clearTimeout(timeoutId)
    }
  }, [x, y, scale, intensity])

  return (
    <motion.button
      ref={buttonRef}
      className={`relative ${className} group`}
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
      {/* Glow effect */}
      <motion.div
        className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at center, ${activeGlowColor}0.3), transparent 70%)`,
          filter: 'blur(10px)'
        }}
      />

      {/* Magnetic field visualization */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          border: `1px solid ${activeGlowColor}0.2)`,
          scale: 1.1,
          opacity: 0
        }}
        whileHover={{
          opacity: 1,
          scale: 1.2,
          transition: {
            duration: 0.3,
            ease: 'easeOut'
          }
        }}
      />

      {/* Content with 3D transform */}
      <motion.div
        style={{
          transformStyle: 'preserve-3d',
          transform: 'translateZ(20px)'
        }}
      >
        {children}
      </motion.div>

      {/* Particle effects */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={false}
        animate={{
          background: [
            `radial-gradient(circle at center, ${activeGlowColor}0), transparent)`,
            `radial-gradient(circle at center, ${activeGlowColor}0.2), transparent)`
          ]
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut'
        }}
      />
    </motion.button>
  )
}

