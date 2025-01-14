'use client'

import { CustomScrollbar } from '@/views/components/ui/custom-scrollbar'
import { MouseFollower } from '@/views/components/ui/mouse-follower'
import { GradientBlur } from '@/views/components/ui/gradient-blur'
import { motion, useScroll } from 'framer-motion'
import { useState, useEffect } from 'react'

export function SiteWrapper({ children }: { children: React.ReactNode }) {
  const { scrollY } = useScroll()
  const [hasScrolled, setHasScrolled] = useState(false)

  useEffect(() => {
    return scrollY.onChange((latest) => {
      setHasScrolled(latest > 50)
    })
  }, [scrollY])

  return (
    <div className="relative min-h-screen bg-neutral-950">
      <CustomScrollbar />
      <MouseFollower />
      <GradientBlur />
      
      {/* Progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-lime-400 origin-left z-50"
        style={{ scaleX: scrollY }}
      />

      {/* Back to top button */}
      <motion.button
        className="fixed bottom-8 right-8 p-4 rounded-full bg-lime-400 text-neutral-900 z-50 shadow-lg"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ 
          opacity: hasScrolled ? 1 : 0,
          scale: hasScrolled ? 1 : 0
        }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 15.75l7.5-7.5 7.5 7.5"
          />
        </svg>
      </motion.button>

      {children}
    </div>
  )
}

