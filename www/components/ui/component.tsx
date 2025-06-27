'use client'

import { useTheme } from '../theme-provider'
import { cn } from '../../controllers/lib/utils'
import { ReactNode } from 'react'

interface StyleConfig {
  light: string
  dark: string
}

interface ComponentProps {
  children?: ReactNode
  className?: string,
  elementReference? : any,
  styles?: {
    root?: StyleConfig
    text?: StyleConfig
    background?: StyleConfig
    border?: StyleConfig
  }
}

export function Component({ children, className, elementReference, styles }: ComponentProps) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const getThemeStyles = () => {
    const themeClasses: string[] = []

    if (styles?.root) {
      themeClasses.push(isDark ? styles.root.dark : styles.root.light)
    }
    if (styles?.text) {
      themeClasses.push(isDark ? styles.text.dark : styles.text.light)
    }
    if (styles?.background) {
      themeClasses.push(isDark ? styles.background.dark : styles.background.light)
    }
    if (styles?.border) {
      themeClasses.push(isDark ? styles.border.dark : styles.border.light)
    }

    return themeClasses.join(' ')
  }

  return (
    <div ref={elementReference ?? null} className={cn(getThemeStyles(), className)}>
      {children ?? <></>}
    </div>
  )
}

