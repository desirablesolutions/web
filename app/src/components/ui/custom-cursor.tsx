'use client'

import { useEffect, useRef } from 'react'
import { motion, useSpring, useMotionValue } from 'framer-motion'

export function CustomCursor() {
  // Refs for performance
  const cursorRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number>(0)
  const isVisibleRef = useRef(false)

  // Motion values with custom spring configs
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const scale = useMotionValue(0)
  const opacity = useMotionValue(0)

  // Springs with custom configs for natural movement
  const springConfig = {
    damping: 15,
    stiffness: 150,
    mass: 0.2
  }

  const xSpring = useSpring(x, springConfig)
  const ySpring = useSpring(y, springConfig)
  const scaleSpring = useSpring(scale, {
    ...springConfig,
    stiffness: 200
  })
  const opacitySpring = useSpring(opacity, {
    damping: 20,
    stiffness: 300
  })

  useEffect(() => {
    let prevX = 0
    let prevY = 0
    let lastUpdate = Date.now()
    const threshold = 0.1 // Minimum movement threshold
    const updateInterval = 1000 / 60 // 60fps

    function updateCursor(e: MouseEvent) {
      const now = Date.now()
      if (now - lastUpdate < updateInterval) return // Rate limiting

      if (!isVisibleRef.current) {
        isVisibleRef.current = true
        opacity.set(1)
        scale.set(1)
      }

      const deltaX = Math.abs(e.clientX - prevX)
      const deltaY = Math.abs(e.clientY - prevY)

      // Only update if movement is significant
      if (deltaX > threshold || deltaY > threshold) {
        prevX = e.clientX
        prevY = e.clientY

        // Calculate cursor position with offset
        const nextX = e.clientX - 4
        const nextY = e.clientY - 4

        // Update motion values
        x.set(nextX)
        y.set(nextY)

        // Update timestamp
        lastUpdate = now
      }
    }

    function onMouseLeave() {
      isVisibleRef.current = false
      opacity.set(0)
      scale.set(0)
    }

    function onMouseEnter() {
      isVisibleRef.current = true
      opacity.set(1)
      scale.set(1)
    }

    // Hide default cursor
    document.documentElement.style.cursor = 'none'
    document.documentElement.classList.add('custom-cursor')

    // Event listeners with passive option for better performance
    document.addEventListener('mousemove', updateCursor, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('mouseenter', onMouseEnter)

    return () => {
      document.documentElement.style.cursor = 'auto'
      document.documentElement.classList.remove('custom-cursor')
      document.removeEventListener('mousemove', updateCursor)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('mouseenter', onMouseEnter)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [x, y, opacity, scale])

  return (
    <motion.div
      ref={cursorRef}
      className="fixed pointer-events-none z-[100] mix-blend-difference will-change-transform"
      style={{
        x: xSpring,
        y: ySpring,
        scale: scaleSpring,
        opacity: opacitySpring
      }}
    >
      <motion.div
        className="relative flex items-center justify-center"
        initial={false}
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div className="w-2 h-2 rounded-full bg-lime-400" />
        <div className="absolute inset-0 rounded-full bg-lime-400/30 animate-ping" />
      </motion.div>
    </motion.div>
  )
}

