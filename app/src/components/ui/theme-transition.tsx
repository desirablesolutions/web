'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

interface ThemeTransitionProps {
  position: { x: number; y: number }
  onComplete: () => void
}

export function ThemeTransition({ position, onComplete }: ThemeTransitionProps) {
  const [windowSize, setWindowSize] = useState({
    width: 0,
    height: 0
  })

  useEffect(() => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight
    })

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const maxRadius = Math.sqrt(
    Math.pow(Math.max(position.x, windowSize.width - position.x), 2) +
    Math.pow(Math.max(position.y, windowSize.height - position.y), 2)
  )

  return (
    <AnimatePresence>
      <motion.div
        key="theme-transition"
        className="fixed inset-0 z-[100] pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onAnimationComplete={onComplete}
      >
        <svg
          className="absolute w-full h-full"
          viewBox={`0 0 ${windowSize.width} ${windowSize.height}`}
        >
          <motion.circle
            cx={position.x}
            cy={position.y}
            r="0"
            className="fill-current text-neutral-950 dark:text-white transition-colors duration-300"
            initial={{ r: 0 }}
            animate={{
              r: maxRadius,
              transition: { 
                duration: 0.6,
                ease: [0.32, 0, 0.67, 0], // Custom easing for smoother animation
                type: "spring",
                stiffness: 150,
                damping: 30
              }
            }}
            exit={{
              r: maxRadius,
              opacity: 0,
              transition: {
                duration: 0.4,
                ease: "easeInOut"
              }
            }}
            style={{
              transformOrigin: `${position.x}px ${position.y}px`,
              willChange: 'r, opacity'
            }}
          />
        </svg>
      </motion.div>
    </AnimatePresence>
  )
}

