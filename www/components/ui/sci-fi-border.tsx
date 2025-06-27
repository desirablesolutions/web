'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'

export function SciFiBorder() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const borderColor = isDark ? 'text-emerald-400' : 'text-emerald-600'
  const gradientColor = isDark 
    ? 'rgba(52, 211, 153, 0.3)'
    : 'rgba(16, 185, 129, 0.3)'

  const [points, setPoints] = useState<string>('')

  useEffect(() => {
    const generatePoints = () => {
      const numPoints = 20
      const radius = 100
      let pointsStr = ''

      for (let i = 0; i < numPoints; i++) {
        const angle = (i * 2 * Math.PI) / numPoints
        const x = radius * Math.cos(angle) + radius
        const y = radius * Math.sin(angle) + radius
        pointsStr += `${x},${y} `
      }

      setPoints(pointsStr.trim())
    }

    generatePoints()
  }, [])

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="border-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{stopColor: gradientColor}} stopOpacity="0.3">
              <animate
                attributeName="stop-opacity"
                values="0.3;0.7;0.3"
                dur="4s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" style={{stopColor: gradientColor}} stopOpacity="0.1">
              <animate
                attributeName="stop-opacity"
                values="0.1;0.4;0.1"
                dur="4s"
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Animated corner elements */}
        {[0, 90, 180, 270].map((rotation, i) => (
          <motion.path
            key={i}
            d={`M 0,10 L 10,0 L 20,0`}
            className={borderColor}
            strokeWidth="0.5"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 2,
              ease: "easeInOut",
              repeat: Infinity,
              repeatType: "reverse"
            }}
            style={{
              transform: `translate(${i < 2 ? 0 : '100%'}, ${i % 2 === 0 ? 0 : '100%'}) 
                         rotate(${rotation}deg)`,
              transformOrigin: "0 0"
            }}
          />
        ))}

        {/* Animated polygon */}
        <motion.polygon
          points={points}
          className={`${borderColor}/20`}
          strokeWidth="0.5"
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          style={{
            transform: 'scale(1.5)',
            transformOrigin: 'center',
            filter: 'url(#glow)'
          }}
        />
      </svg>
    </div>
  )
}

