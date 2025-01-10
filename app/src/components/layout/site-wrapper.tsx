'use client'

import { CustomScrollbar } from '../ui/custom-scrollbar'
import { CustomCursor } from '../ui/custom-cursor'
import { GradientBlur } from '../ui/gradient-blur'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'

export function SiteWrapper({ children }: { children: React.ReactNode }) {
  const { scrollYProgress } = useScroll()
  const [hasScrolled, setHasScrolled] = useState(false)
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const bgColor = isDark ? 'bg-neutral-950' : 'bg-white'
  const scrollBarColor = isDark ? 'bg-emerald-400' : 'bg-emerald-600'

  useEffect(() => {
    return scrollYProgress.onChange((latest) => {
      setHasScrolled(latest > 0.05)
    })
  }, [scrollYProgress])

  return (
    <div className={`relative min-h-screen ${bgColor}`}>
      <CustomScrollbar scrollBarColor={scrollBarColor}/>
      <CustomCursor />
      <GradientBlur />
      
      {/* Progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-lime-400 origin-left z-50"
        style={{ scaleX }}
      />

      {/* Back to top button */}
      <motion.button
        className="fixed bottom-8 right-8 p-4 rounded-full bg-lime-400/20 backdrop-blur-sm text-lime-400 z-50 shadow-lg border border-lime-400/20"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ 
          opacity: hasScrolled ? 1 : 0,
          scale: hasScrolled ? 1 : 0
        }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        whileHover={{ 
          scale: 1.1,
          backgroundColor: 'rgba(163, 230, 53, 0.3)'
        }}
        whileTap={{ scale: 0.9 }}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="w-6 h-6"
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 15.75l7.5-7.5 7.5 7.5"
          />
        </motion.svg>
      </motion.button>

      {/* Page transition wrapper */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {children}
      </motion.div>
    </div>
  )
}

