'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { ThemeTransition } from './ui/theme-transition'

type Theme = 'light' | 'dark'

interface ThemeContextType {
  theme: Theme
  toggleTheme: (position?: { x: number; y: number }) => void
  isTransitioning: boolean
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  isTransitioning: false
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark')
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [transitionPosition, setTransitionPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') as Theme
    if (savedTheme) {
      setTheme(savedTheme)
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setTheme(prefersDark ? 'dark' : 'light')
    }
  }, [])

  useEffect(() => {
    const root = window.document.documentElement
    
    // Add a transitioning class for smooth color transitions
    if (isTransitioning) {
      root.classList.add('transitioning-theme')
    } else {
      root.classList.remove('transitioning-theme')
    }

    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    
    // Save theme preference
    localStorage.setItem('theme', theme)
  }, [theme, isTransitioning])

  const toggleTheme = (position?: { x: number; y: number }) => {
    if (isTransitioning) return

    setTransitionPosition(position || {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    })
    setIsTransitioning(true)
    
    // Delay the actual theme change slightly to let the animation start
    requestAnimationFrame(() => {
      setTheme(prev => prev === 'dark' ? 'light' : 'dark')
    })
  }

  const handleTransitionComplete = () => {
    // Add a small delay before removing the transitioning state
    setTimeout(() => {
      setIsTransitioning(false)
    }, 150) // Reduced from 300ms to match shorter animation
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isTransitioning }}>
      {children}
      {isTransitioning && (
        <ThemeTransition
          position={transitionPosition}
          onComplete={handleTransitionComplete}
        />
      )}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)

