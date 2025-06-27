'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { ParallaxTilt } from './ui/parallax-tilt'
import { NeumorphicCard } from './ui/neumorphic-card'
import { ResourceBadge } from './ui/resource-badge'
import { TechStack } from './ui/tech-stack'
import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'

const projects = [
  {
    title: "Quantum Computing Framework",
    description: "Open-source quantum computing framework for divine calculations",
    image: "/placeholder.svg?height=400&width=600",
    technologies: [
      { name: "Python", icon: "/tech/python.svg", color: "#3776AB" },
      { name: "Q#", icon: "/tech/qsharp.svg", color: "#00B4F0" },
      { name: "TensorFlow", icon: "/tech/tensorflow.svg", color: "#FF6F00" }
    ],
    metrics: {
      complexity: "High",
      performance: "99.9%",
      scalability: "Universal"
    },
    resourceType: "repository" as const,
    difficulty: "advanced" as const,
    engagement: "2.5k stars"
  },
  // Add more projects...
]

export function EngineeringShowcase() {
  const containerRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])

  return (
    <section ref={containerRef} className="py-32 bg-neutral-950 relative overflow-hidden">
      <motion.div style={{ y }} className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <span className="text-lime-400 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Engineering Excellence
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 text-white ${playfair.className}`}>
            Technical Mastery
          </h2>
          <p className="text-neutral-400 max-w-2xl mx-auto font-mono">
            Exploring the boundaries of what is possible through divine engineering
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <ParallaxTilt key={project.title}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ delay: index * 0.2 }}
              >
                <NeumorphicCard className="p-6">
                  <div className="relative aspect-video mb-6 overflow-hidden rounded-lg">
                    <motion.img
                      src={project.image}
                      alt={project.title}
                      className="object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>

                  <ResourceBadge
                    type={project.resourceType}
                    difficulty={project.difficulty}
                    engagement={project.engagement}
                    className="mb-4"
                  />

                  <h3 className={`text-xl font-bold mb-2 text-white ${playfair.className}`}>
                    {project.title}
                  </h3>

                  <p className="text-neutral-400 font-mono text-sm mb-4">
                    {project.description}
                  </p>

                  <TechStack technologies={project.technologies} />

                  <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/10">
                    {Object.entries(project.metrics).map(([key, value]) => (
                      <div key={key}>
                        <p className="text-xs text-neutral-500 font-mono mb-1 capitalize">
                          {key}
                        </p>
                        <p className="text-sm text-lime-400 font-mono">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <motion.button
                    className="mt-6 w-full py-3 px-4 bg-lime-400/10 text-lime-400 rounded-lg font-mono text-sm
                             flex items-center justify-center gap-2 group"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    View Project Details
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </NeumorphicCard>
              </motion.div>
            </ParallaxTilt>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

