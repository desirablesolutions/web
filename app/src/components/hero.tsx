'use client'

import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion'
import { playfair } from '@/lib/fonts'
import { RotatingText } from './ui/rotating-text'
import { SciFiBorder } from './ui/sci-fi-border'
import { NeumorphicCard } from './ui/neumorphic-card'
import { ParallaxTilt } from './ui/parallax-tilt'
import { MagneticButton } from './ui/magnetic-button'
import { GradientBlur } from './ui/gradient-blur'
import { Earth } from './ui/earth'
import { ParticleField } from './ui/particle-field'
import { GlowText } from './ui/glow-text'
import { useRef, useEffect } from 'react'
import { NeuralNetwork } from './ui/neural-network'
import { HolographicCard } from './ui/holographic-card'
import { DataStream } from './ui/data-stream'
import { FloatingText } from './ui/floating-text'

const services = [
  "Engineering Excellence",
  "Divine Design",
  "Sacred Innovation",
  "Eternal Growth"
]

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  })

  // Enhanced spring physics
  const springConfig = {
    stiffness: 100,
    damping: 30,
    mass: 0.5
  }

  const y = useSpring(
    useTransform(scrollYProgress, [0, 1], ["0%", "50%"]),
    springConfig
  )
  
  const opacity = useSpring(
    useTransform(scrollYProgress, [0, 0.5], [1, 0]),
    springConfig
  )

  const scale = useSpring(
    useTransform(scrollYProgress, [0, 0.5], [1, 0.8]),
    springConfig
  )

  const rotateX = useSpring(
    useTransform(mouseY, [-300, 300], [5, -5]),
    springConfig
  )
  
  const rotateY = useSpring(
    useTransform(mouseX, [-300, 300], [-5, 5]),
    springConfig
  )

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e
      const { innerWidth, innerHeight } = window
      const x = clientX - innerWidth / 2
      const y = clientY - innerHeight / 2
      mouseX.set(x)
      mouseY.set(y)
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [mouseX, mouseY])

  return (
    <section 
      ref={ref} 
      className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-neutral-950"
    >
      <NeuralNetwork />
      <GradientBlur />
      <ParticleField />
      <Earth />

      <motion.div 
        className="container mx-auto px-4 sm:px-6 relative z-10"
        style={{ y, opacity, scale }}
      >
        <div className="max-w-4xl mx-auto">
          <HolographicCard 
            className="p-6 sm:p-8 md:p-12"
            depth={40}
            intensity={1.5}
          >
            <SciFiBorder />
            
            <div className="text-center flex flex-col items-center justify-center gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="h-8"
              >
                <RotatingText words={services} interval={3000} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <GlowText 
                  className="relative inline-block text-lime-400 text-sm tracking-widest uppercase mb-6 font-mono"
                  glowColor="lime"
                >
                  <span className="relative z-10">Serving Godkind</span>
                  <motion.span
                    className="absolute inset-0 bg-lime-400/20 rounded-full"
                    initial={{ scale: 0 }}
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ 
                      duration: 2,
                      repeat: Infinity,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                  />
                </GlowText>
              </motion.div>
                
              <motion.div
                style={{
                  rotateX,
                  rotateY,
                  transformStyle: 'preserve-3d',
                  transformPerspective: 1000
                }}
              >
                <FloatingText
                  className={`text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-8 text-white ${playfair.className} leading-tight`}
                  delay={0.2}
                >
                  We solve problems
                </FloatingText>
                <FloatingText
                  className={`text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-8 text-white ${playfair.className} leading-tight`}
                  delay={0.4}
                >
                  for Godkind
                </FloatingText>
              </motion.div>

              <motion.p
                className="text-lg md:text-xl text-neutral-400 max-w-xl mx-auto font-mono leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                <GlowText>
                  Combining divine inspiration with technical excellence to create solutions that transcend ordinary boundaries.
                </GlowText>
              </motion.p>

              <motion.div
                className="flex flex-col sm:flex-row justify-center gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
              >
                <MagneticButton 
                  className="group relative px-8 py-3 bg-lime-400 text-neutral-900 rounded-full font-mono overflow-hidden"
                  intensity={2}
                >
                  <span className="relative z-10">Start Your Journey</span>
                  <motion.div
                    className="absolute inset-0 bg-lime-300"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: 0 }}
                    transition={{ 
                      duration: 0.3,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                  />
                </MagneticButton>
                <MagneticButton 
                  className="group relative px-8 py-3 rounded-full font-mono overflow-hidden"
                  intensity={2}
                >
                  <span className="relative z-10 text-white">Learn More</span>
                  <motion.div
                    className="absolute inset-0 border border-white/20"
                    initial={{ scale: 1 }}
                    whileHover={{ scale: 1.1 }}
                    transition={{ 
                      duration: 0.3,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                  />
                </MagneticButton>
              </motion.div>

              <div className="grid grid-cols-3 gap-6 mt-8">
                <div className="text-center">
                  <DataStream
                    value={9999}
                    suffix="+"
                    className="text-2xl font-bold text-emerald-400"
                    duration={3}
                  />
                  <p className="text-sm text-neutral-400 mt-2">Divine Solutions</p>
                </div>
                <div className="text-center">
                  <DataStream
                    value={100}
                    suffix="%"
                    className="text-2xl font-bold text-emerald-400"
                    duration={3}
                  />
                  <p className="text-sm text-neutral-400 mt-2">Client Satisfaction</p>
                </div>
                <div className="text-center">
                  <DataStream
                    value={42}
                    className="text-2xl font-bold text-emerald-400"
                    duration={3}
                  />
                  <p className="text-sm text-neutral-400 mt-2">Global Presence</p>
                </div>
              </div>
            </div>
          </HolographicCard>
        </div>
      </motion.div>

      <motion.div 
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        animate={{ 
          y: [0, 10, 0],
          opacity: [0.5, 1, 0.5]
        }}
        transition={{ 
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2">
          <motion.div 
            className="w-1 h-2 bg-lime-400 rounded-full"
            animate={{
              y: [0, 12, 0]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
      </motion.div>
    </section>
  )
}

