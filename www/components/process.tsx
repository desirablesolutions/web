'use client'

import { motion } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { Brain, Lightbulb, Code2, Rocket, ArrowRight } from 'lucide-react'

const processes = [
  {
    icon: Brain,
    title: "Divine Understanding",
    description: "We begin by deeply understanding your vision and mission"
  },
  {
    icon: Lightbulb,
    title: "Inspired Ideation",
    description: "Transform challenges into innovative solutions"
  },
  {
    icon: Code2,
    title: "Sacred Creation",
    description: "Build with precision and divine attention to detail"
  },
  {
    icon: Rocket,
    title: "Ethereal Launch",
    description: "Deploy your solution to serve humanity"
  }
]

export function Process() {
  return (
    <section className="py-32 bg-neutral-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <span className="text-lime-600 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Our Process
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 ${playfair.className}`}>
            Divine Methodology
          </h2>
          <p className="text-neutral-600 max-w-2xl mx-auto font-mono">
            Our approach combines ancient wisdom with modern technology
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {processes.map((process, index) => (
            <motion.div
              key={process.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
            >
              <div className="relative group">
                <div className="absolute inset-0 bg-lime-100 rounded-2xl transform transition-transform group-hover:scale-105" />
                <div className="relative p-8">
                  <div className="mb-4 w-12 h-12 bg-lime-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <process.icon className="w-6 h-6 text-lime-700" />
                  </div>
                  <h3 className={`text-xl font-bold mb-2 ${playfair.className}`}>
                    {process.title}
                  </h3>
                  <p className="text-neutral-600 font-mono text-sm">
                    {process.description}
                  </p>
                  <ArrowRight className="w-5 h-5 mt-4 text-lime-600 transform group-hover:translate-x-2 transition-transform" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

