'use client'

import { motion } from 'framer-motion'
import { useTheme } from './theme-provider'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    })
  }

  return (
    <motion.button
      onClick={handleClick}
      className="relative w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 
                 flex items-center justify-center group overflow-hidden"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-yellow-300 to-yellow-500 dark:from-blue-900 dark:to-purple-900 opacity-0 group-hover:opacity-10"
        initial={false}
        animate={{
          opacity: theme === 'dark' ? 0.1 : 0
        }}
      />
      
      {/* Sun */}
      <motion.div
        className="absolute"
        initial={false}
        animate={{
          scale: theme === 'dark' ? 0 : 1,
          rotate: theme === 'dark' ? -180 : 0,
          opacity: theme === 'dark' ? 0 : 1
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        ☀️
      </motion.div>

      {/* Moon */}
      <motion.div
        className="absolute"
        initial={false}
        animate={{
          scale: theme === 'dark' ? 1 : 0,
          rotate: theme === 'dark' ? 0 : 180,
          opacity: theme === 'dark' ? 1 : 0
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        🌙
      </motion.div>
      
      <motion.div
        className="absolute inset-0 rounded-full border border-neutral-200 dark:border-neutral-700"
        initial={false}
        animate={{
          opacity: theme === 'dark' ? 0.2 : 0.1
        }}
      />
    </motion.button>
  )
}

