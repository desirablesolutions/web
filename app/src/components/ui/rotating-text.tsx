'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

interface RotatingTextProps {
  words: string[]
  interval?: number
}

export function RotatingText({ words, interval = 2000 }: RotatingTextProps) {
  const [index, setIndex] = useState(0)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    // Calculate maximum width of all words
    const tempDiv = document.createElement('div')
    tempDiv.style.position = 'absolute'
    tempDiv.style.visibility = 'hidden'
    tempDiv.style.fontSize = 'inherit'
    tempDiv.style.fontFamily = 'inherit'
    document.body.appendChild(tempDiv)

    let maxWidth = 0
    words.forEach(word => {
      tempDiv.textContent = word
      maxWidth = Math.max(maxWidth, tempDiv.offsetWidth)
    })

    document.body.removeChild(tempDiv)
    setWidth(maxWidth)
  }, [words])

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % words.length)
    }, interval)
    return () => clearInterval(timer)
  }, [words.length, interval])

  return (
    <span 
      className="inline-block relative overflow-hidden align-bottom text-center"
      style={{ 
        width: width ? `${width + 20}px` : 'auto', // Added 20px padding
        minWidth: '200px',
        maxWidth: '100%'
      }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="block text-lime-400"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

