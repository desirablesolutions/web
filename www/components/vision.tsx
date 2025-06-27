'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { useRef } from 'react'
import { Eye, Heart, Lightbulb, Infinity } from 'lucide-react'
import { ParallaxTilt } from './ui/parallax-tilt'
import { NeumorphicCard } from './ui/neumorphic-card'

const visionPoints = [
  {
    icon: Eye,
    title: "Divine Perspective",
    description: "Seeing beyond conventional boundaries to unlock unprecedented possibilities",
  },
  {
    icon: Heart,
    title: "Sacred Purpose",
    description: "Aligning technology with the highest good of humanity",
  },
  {
    icon: Lightbulb,
    title: "Inspired Innovation",
    description: "Creating solutions that bridge the physical and digital realms",
  },
  {
    icon: Infinity,
    title: "Eternal Growth",
    description: "Continuously evolving while staying true to our divine mission",
  }
]

export function Vision() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])
  const y = useTransform(scrollYProgress, [0, 1], ["100px", "-100px"])

  return (
    <section ref={containerRef} className="py-32 bg-neutral-950 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-[500px] h-[500px] rounded-full bg-lime-400/5 blur-3xl"
          style={{ opacity, y }}
        />
        <motion.div
          className="absolute right-0 w-[500px] h-[500px] rounded-full bg-lime-400/5 blur-3xl"
          style={{ opacity, y }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <span className="text-lime-400 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Our Vision
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 text-white ${playfair.className}`}>
            Divine Direction
          </h2>
          <p className="text-neutral-400 max-w-2xl mx-auto font-mono">
            Guiding humanity towards a harmonious future through divine technology
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {visionPoints.map((point, index) => (
            <ParallaxTilt key={point.title}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
              >
                <NeumorphicCard className="p-8">
                  <div className="flex items-start gap-6">
                    <div className="w-12 h-12 rounded-xl bg-lime-400/10 flex items-center justify-center">
                      <point.icon className="w-6 h-6 text-lime-400" />
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold mb-3 text-white ${playfair.className}`}>
                        {point.title}
                      </h3>
                      <p className="text-neutral-400 font-mono text-sm leading-relaxed">
                        {point.description}
                      </p>
                    </div>
                  </div>
                </NeumorphicCard>
              </motion.div>
            </ParallaxTilt>
          ))}
        </div>

        {/* Vision Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-20 text-center"
        >
          <blockquote className={`text-2xl md:text-3xl text-white max-w-3xl mx-auto leading-relaxed ${playfair.className}`}>
            "We envision a world where technology serves as a bridge between human potential and divine wisdom."
          </blockquote>
          <cite className="mt-6 block text-lime-400 font-mono text-sm">
            — Desirable Solutions Foundation
          </cite>
        </motion.div>
      </div>
    </section>
  )
}

