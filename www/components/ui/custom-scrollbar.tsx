'use client'

import { useEffect } from 'react'
import { useTheme } from 'next-themes';

export function CustomScrollbar() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      ::-webkit-scrollbar {
        width: 12px;
        height: 12px;
      }
      
      ::-webkit-scrollbar-track {
        background: ${isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.1)'};
        border-radius: 6px;
      }
      
      ::-webkit-scrollbar-thumb {
        background: ${isDark ? 'rgba(52, 211, 153, 0.3)' : 'rgba(16, 185, 129, 0.3)'};
        border-radius: 6px;
        border: 3px solid transparent;
        background-clip: padding-box;
      }
      
      ::-webkit-scrollbar-thumb:hover {
        background: ${isDark ? 'rgba(52, 211, 153, 0.5)' : 'rgba(16, 185, 129, 0.5)'};
      }
      
      ::-webkit-scrollbar-corner {
        background: transparent;
      }
      
      * {
        scrollbar-width: thin;
        scrollbar-color: ${isDark ? 'rgba(52, 211, 153, 0.3)' : 'rgba(16, 185, 129, 0.3)'} rgba(0, 0, 0, 0.1);
      }

      @media (max-width: 768px) {
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
      }
    `
    document.head.appendChild(style)
    
    return () => {
      document.head.removeChild(style)
    }
  }, [isDark])

  return null
}

