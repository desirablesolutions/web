'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { useTheme } from 'next-themes'

export function Earth() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  })

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"])
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 45])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2])

  const { theme } = useTheme()
  const isDark = theme === 'dark'

  // Update grid colors
  const gridColor = isDark ? 'stroke-emerald-400/10' : 'stroke-emerald-600/10'
  const continentColor = isDark ? 'fill-emerald-400/20' : 'fill-emerald-600/20'

  return (
    <motion.div
      ref={ref}
      style={{
        y,
        scale,
        position: 'absolute',
        inset: 0,
        zIndex: 0
      }}
      className="opacity-30"
    >
      <motion.svg
        viewBox="0 0 800 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ rotate }}
        animate={{ rotate: 360 }}
        transition={{
          duration: 60,
          repeat: Infinity,
          ease: "linear"
        }}
      >
        {/* Earth base sphere */}
        <circle cx="400" cy="400" r="380" className="fill-lime-900/20" />
        
        {/* Grid system */}
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.path
            key={`lat-${i}`}
            d={`M50 ${100 + i * 50} Q400 ${50 + i * 50} 750 ${100 + i * 50}`}
            className={gridColor}
            strokeWidth="1"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: i * 0.1 }}
          />
        ))}
        
        {Array.from({ length: 24 }).map((_, i) => (
          <motion.path
            key={`long-${i}`}
            d={`M${200 + i * 20} 50 Q${200 + i * 20} 400 ${200 + i * 20} 750`}
            className={gridColor}
            strokeWidth="1"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: i * 0.05 }}
          />
        ))}

        {/* North America */}
        <motion.path
          d="M250 150 Q300 140 350 160 Q400 180 420 220 Q440 260 430 300 Q420 340 380 360 Q340 380 300 370 Q260 360 240 320 Q220 280 230 240 Q240 200 250 150"
          className={continentColor}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1 }}
        />

        {/* South America */}
        <motion.path
          d="M320 380 Q350 370 380 390 Q410 410 420 450 Q430 490 420 530 Q410 570 380 590 Q350 610 320 600 Q290 590 280 550 Q270 510 280 470 Q290 430 320 380"
          className={continentColor}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        />

        {/* Europe */}
        <motion.path
          d="M450 180 Q480 170 510 180 Q540 190 550 220 Q560 250 550 280 Q540 310 510 320 Q480 330 450 320 Q420 310 410 280 Q400 250 410 220 Q420 190 450 180"
          className={continentColor}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
        />

        {/* Africa */}
        <motion.path
          d="M480 300 Q520 290 560 310 Q600 330 620 370 Q640 410 630 450 Q620 490 580 510 Q540 530 500 520 Q460 510 440 470 Q420 430 430 390 Q440 350 480 300"
          className={continentColor}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
        />

        {/* Asia */}
        <motion.path
          d="M550 150 Q600 140 650 160 Q700 180 720 220 Q740 260 730 300 Q720 340 670 360 Q620 380 570 370 Q520 360 500 320 Q480 280 490 240 Q500 200 550 150"
          className={continentColor}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        />

        {/* Australia */}
        <motion.path
          d="M650 450 Q680 440 710 460 Q740 480 750 510 Q760 540 750 570 Q740 600 710 620 Q680 640 650 630 Q620 620 610 590 Q600 560 610 530 Q620 500 650 450"
          className={continentColor}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, delay: 1 }}
        />

        {/* Animated atmosphere effect */}
        <motion.circle
          cx="400"
          cy="400"
          r="390"
          className="stroke-lime-400/30"
          fill="none"
          strokeWidth="1"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        />
      </motion.svg>
    </motion.div>
  )
}

