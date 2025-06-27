'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useTheme } from '../theme-provider'
import { debounce } from '../../controllers/lib/utils'

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  connections: number[]
  energy: number
}

export function NeuralNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const { theme } = useTheme()
  const [nodes, setNodes] = useState<Node[]>([])
  const isDark = theme === 'dark'
  const rafRef = useRef<number>()
  const springConfig = { stiffness: 100, damping: 30 }

  // Smooth mouse movement
  const mouseXSpring = useSpring(mouseX, springConfig)
  const mouseYSpring = useSpring(mouseY, springConfig)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const nodeCount = Math.min(window.innerWidth / 20, 100) // Responsive node count
    const connectionDistance = Math.min(window.innerWidth / 8, 150)
    const nodeRadius = 2
    const maxConnections = 3
    const energyTransferRate = 0.02

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.scale(dpr, dpr)
    }

    const initNodes = () => {
      const newNodes: Node[] = []
      for (let i = 0; i < nodeCount; i++) {
        newNodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          connections: [],
          energy: Math.random()
        })
      }
      setNodes(newNodes)
    }

    const updateNodes = () => {
      setNodes(prevNodes => {
        return prevNodes.map(node => {
          let x = node.x + node.vx
          let y = node.y + node.vy
          let energy = node.energy

          // Boundary check with smooth bounce
          if (x < 0 || x > canvas.width) {
            node.vx *= -0.8
            x = Math.max(0, Math.min(canvas.width, x))
          }
          if (y < 0 || y > canvas.height) {
            node.vy *= -0.8
            y = Math.max(0, Math.min(canvas.height, y))
          }

          // Energy decay and regeneration
          energy = Math.max(0, Math.min(1, energy - 0.001 + Math.random() * 0.002))

          return { ...node, x, y, energy, connections: [] }
        })
      })
    }

    const drawNetwork = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      const mousePos = { 
        x: mouseXSpring.get(), 
        y: mouseYSpring.get() 
      }

      const nodeColor = isDark ? '#34d399' : '#10b981'
      const glowColor = isDark ? 'rgba(52, 211, 153, 0.2)' : 'rgba(16, 185, 129, 0.2)'

      nodes.forEach((node, i) => {
        node.connections = []
        let connections = 0
        
        // Mouse interaction
        const mouseDistance = Math.hypot(mousePos.x - node.x, mousePos.y - node.y)
        if (mouseDistance < connectionDistance * 1.5) {
          const energyTransfer = (1 - mouseDistance / (connectionDistance * 1.5)) * energyTransferRate
          node.energy = Math.min(1, node.energy + energyTransfer)

          // Draw connection to mouse
          ctx.beginPath()
          ctx.moveTo(node.x, node.y)
          ctx.lineTo(mousePos.x, mousePos.y)
          ctx.strokeStyle = `rgba(52, 211, 153, ${node.energy * 0.3})`
          ctx.lineWidth = node.energy * 2
          ctx.stroke()
        }

        // Node connections
        nodes.forEach((otherNode, j) => {
          if (i !== j && connections < maxConnections) {
            const distance = Math.hypot(otherNode.x - node.x, otherNode.y - node.y)
            if (distance < connectionDistance && !node.connections.includes(j)) {
              node.connections.push(j)
              otherNode.connections.push(i)
              connections++

              const avgEnergy = (node.energy + otherNode.energy) / 2
              ctx.beginPath()
              ctx.moveTo(node.x, node.y)
              ctx.lineTo(otherNode.x, otherNode.y)
              ctx.strokeStyle = `rgba(52, 211, 153, ${avgEnergy * 0.2})`
              ctx.lineWidth = avgEnergy
              ctx.stroke()
            }
          }
        })

        // Draw node with glow effect
        ctx.beginPath()
        ctx.arc(node.x, node.y, nodeRadius * (1 + node.energy), 0, Math.PI * 2)
        ctx.fillStyle = nodeColor
        ctx.shadowColor = glowColor
        ctx.shadowBlur = 10 * node.energy
        ctx.fill()
        ctx.shadowBlur = 0
      })
    }

    const animate = () => {
      updateNodes()
      drawNetwork()
      rafRef.current = requestAnimationFrame(animate)
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseX.set(e.clientX - rect.left)
      mouseY.set(e.clientY - rect.top)
    }

    const debouncedHandleMouseMove = debounce(handleMouseMove, 5)
    const debouncedResize = debounce(() => {
      resizeCanvas()
      initNodes()
    }, 100)

    resizeCanvas()
    initNodes()
    animate()

    window.addEventListener('resize', debouncedResize)
    window.addEventListener('mousemove', debouncedHandleMouseMove)

    return () => {
      window.removeEventListener('resize', debouncedResize)
      window.removeEventListener('mousemove', debouncedHandleMouseMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [mouseX, mouseY, theme])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-30"
    />
  )
}

