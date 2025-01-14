'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface MasonryGridProps {
  children: React.ReactNode[]
  columns?: number
  gap?: number
  className?: string
}

export function MasonryGrid({ 
  children, 
  columns = 4,
  gap = 8,
  className = '' 
}: MasonryGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [columnHeights, setColumnHeights] = useState<number[]>([])
  const [positions, setPositions] = useState<{ x: number; y: number }[]>([])
  const [gridWidth, setGridWidth] = useState(0)

  useEffect(() => {
    const updateLayout = () => {
      if (!gridRef.current) return

      const grid = gridRef.current
      const gridWidth = grid.offsetWidth
      const columnWidth = (gridWidth - (gap * (columns - 1))) / columns
      setGridWidth(gridWidth)

      // Initialize column heights
      const heights = new Array(columns).fill(0)
      const newPositions: { x: number; y: number }[] = []

      // Calculate positions for each child
      Array.from(grid.children).forEach((child, i) => {
        const element = child as HTMLElement
        if (!element) return // Add safety check

        const shortestColumn = heights.indexOf(Math.min(...heights))
        const x = shortestColumn * (columnWidth + gap)
        const y = heights[shortestColumn]

        newPositions[i] = { x, y }
        
        // Add safety check for element height
        const elementHeight = element.offsetHeight || 0
        heights[shortestColumn] += elementHeight + gap
      })

      // Ensure all heights are valid numbers
      const validHeights = heights.map(height => isFinite(height) ? height : 0)
      setColumnHeights(validHeights)
      setPositions(newPositions)
    }

    const resizeObserver = new ResizeObserver(updateLayout)
    if (gridRef.current) {
      resizeObserver.observe(gridRef.current)
    }

    return () => resizeObserver.disconnect()
  }, [columns, gap, children.length])

  return (
    <div
      ref={gridRef}
      className={`relative w-full ${className}`}
      style={{ height: columnHeights.length > 0 ? `${Math.max(...columnHeights)}px` : 'auto' }}
    >
      {children.map((child, i) => (
        <motion.div
          key={i}
          className="absolute"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{
            opacity: 1,
            scale: 1,
            x: positions[i]?.x || 0,
            y: positions[i]?.y || 0,
            width: gridWidth ? `${(gridWidth - (gap * (columns - 1))) / columns}px` : 'auto'
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            delay: i * 0.05
          }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  )
}

