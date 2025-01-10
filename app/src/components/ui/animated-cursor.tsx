'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'

interface CursorState {
  type: 'default' | 'button' | 'link' | 'text'
  size: number
  text?: string
}

export function AnimatedCursor() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [cursorState, setCursorState] = useState<CursorState>({
    type: 'default',
    size: 20
  })

  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  
  const springConfig = {
    damping: 25,
    stiffness: 700,
    mass: 0.5
  }

  const cursorXSpring = useSpring(cursorX, springConfig)
  const cursorYSpring = useSpring(cursorY, springConfig)

  const scale = useTransform(
    cursorXSpring,
    [-100, 0],
    [0, cursorState.type === 'default' ? 1 : 1.5]
  )

  const rotation = useMotionValue(0)
  const rotationSpring = useSpring(rotation, springConfig)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX - cursorState.size / 2)
      cursorY.set(e.clientY - cursorState.size / 2)

      // Calculate rotation based on movement direction
      const dx = e.movementX
      const dy = e.movementY
      const angle = Math.atan2(dy, dx) * (180 / Math.PI)
      if (dx !== 0 || dy !== 0) {
        rotation.set(angle)
      }
    }

    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      
      if (target.tagName === 'BUTTON' || target.tagName === 'A') {
        setCursorState({
          type: 'button',
          size: 60,
          text: target.getAttribute('data-cursor-text') || ''
        })
      } else if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        setCursorState({
          type: 'text',
          size: 40
        })
      }
    }

    const handleMouseLeave = () => {
      setCursorState({
        type: 'default',
        size: 20
      })
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseenter', handleMouseEnter, true)
    document.addEventListener('mouseleave', handleMouseLeave, true)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseenter', handleMouseEnter, true)
      document.removeEventListener('mouseleave', handleMouseLeave, true)
    }
  }, [cursorX, cursorY, cursorState.size, rotation])

  const cursorColor = isDark ? '#34d399' : '#10b981'
  const cursorBg = isDark ? 'rgba(52, 211, 153, 0.1)' : 'rgba(16, 185, 129, 0.1)'

  return (
    <>
      {/* Main cursor */}
      <motion.div
        className="fixed pointer-events-none z-50 mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          rotate: rotationSpring,
          scale,
          width: cursorState.size,
          height: cursorState.size
        }}
      >
        <motion.div
          className="w-full h-full rounded-full border-2"
          style={{
            borderColor: cursorColor,
            backgroundColor: cursorBg
          }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 20
          }}
        />
        
        {cursorState.text && (
          <motion.span
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-mono whitespace-nowrap"
            style={{ color: cursorColor }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {cursorState.text}
          </motion.span>
        )}
      </motion.div>

      {/* Trailing dots */}
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          className="fixed pointer-events-none z-50 w-1 h-1 rounded-full"
          style={{
            x: useSpring(cursorX, {
              ...springConfig,
              delay: i * 0.05
            }),
            y: useSpring(cursorY, {
              ...springConfig,
              delay: i * 0.05
            }),
            backgroundColor: cursorColor,
            opacity: 0.3 - i * 0.05
          }}
        />
      ))}
    </>
  )
}

