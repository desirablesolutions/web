'use client'

import { motion } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { Brain, Cpu, Code2, Globe, Shield, Sparkles } from 'lucide-react'
import { ParallaxTilt } from './ui/parallax-tilt'
import { OrganicCard } from './ui/organic-card'
import { GradientSection } from './ui/gradient-section'
import { Component } from './ui/component'

const technologies = [
  {
    icon: Brain,
    title: "Artificial Intelligence",
    description: "Advanced machine learning solutions for divine intelligence",
    color: "from-purple-500/20 via-purple-500/10 to-transparent"
  },
  {
    icon: Cpu,
    title: "Quantum Computing",
    description: "Harnessing quantum mechanics for unprecedented processing power",
    color: "from-blue-500/20 via-blue-500/10 to-transparent"
  },
  {
    icon: Code2,
    title: "Sacred Algorithms",
    description: "Optimized code structures inspired by divine patterns",
    color: "from-lime-500/20 via-lime-500/10 to-transparent"
  },
  {
    icon: Globe,
    title: "Neural Networks",
    description: "Bio-inspired computing systems that learn and adapt",
    color: "from-orange-500/20 via-orange-500/10 to-transparent"
  },
  {
    icon: Shield,
    title: "Blockchain Security",
    description: "Immutable protection through distributed ledger technology",
    color: "from-red-500/20 via-red-500/10 to-transparent"
  },
  {
    icon: Sparkles,
    title: "Divine Integration",
    description: "Seamless fusion of spiritual wisdom with modern tech",
    color: "from-yellow-500/20 via-yellow-500/10 to-transparent"
  }
]

export function Technology() {
  return (
    <GradientSection
      variant="primary"
      dividerType="wave"
      className="py-32 bg-black"
    >
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <Component
            styles={{
              text: {
                light: 'text-emerald-700',
                dark: 'text-emerald-400'
              }
            }}
            className="text-sm tracking-widest uppercase mb-4 inline-block font-mono"
          >
            Our Technology
          </Component>
          <Component
            styles={{
              text: {
                light: 'text-neutral-900',
                dark: 'text-white'
              }
            }}
            className={`text-4xl md:text-5xl font-bold mb-6 ${playfair.className}`}
          >
            Divine Innovation
          </Component>
          <Component
            styles={{
              text: {
                light: 'text-neutral-600',
                dark: 'text-neutral-400'
              }
            }}
            className="max-w-2xl mx-auto font-mono"
          >
            Cutting-edge technologies infused with sacred wisdom
          </Component>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {technologies.map((tech, index) => (
            <ParallaxTilt key={tech.title}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
              >
                <OrganicCard
                  variant={index % 3 === 0 ? 'primary' : index % 3 === 1 ? 'secondary' : 'accent'}
                  shape={index % 3 === 0 ? 'blob1' : index % 3 === 1 ? 'blob2' : 'blob3'}
                  className="p-8"
                >
                  <tech.icon className="w-10 h-10 text-emerald-400 dark:text-emerald-300 mb-6" />
                  <Component
                    styles={{
                      text: {
                        light: 'text-neutral-900',
                        dark: 'text-white'
                      }
                    }}
                    className={`text-xl font-bold mb-4 ${playfair.className}`}
                  >
                    {tech.title}
                  </Component>
                  <Component
                    styles={{
                      text: {
                        light: 'text-neutral-600',
                        dark: 'text-neutral-400'
                      }
                    }}
                    className="font-mono text-sm"
                  >
                    {tech.description}
                  </Component>
                  <motion.div
                    className="mt-6 inline-flex items-center text-sm font-mono"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <Component
                      styles={{
                        text: {
                          light: 'text-emerald-700 hover:text-emerald-800',
                          dark: 'text-emerald-400 hover:text-emerald-300'
                        }
                      }}
                    >
                      Learn more →
                    </Component>
                  </motion.div>
                </OrganicCard>
              </motion.div>
            </ParallaxTilt>
          ))}
        </div>
      </div>
    </GradientSection>
  )
}

