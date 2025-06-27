'use client'

import { motion } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import Image from 'next/image'

const projects = [
  {
    title: "Ethereal Analytics",
    category: "AI & Machine Learning",
    image: "/placeholder.svg?height=600&width=800"
  },
  {
    title: "Divine Dashboard",
    category: "UX/UI Design",
    image: "/placeholder.svg?height=600&width=800"
  },
  {
    title: "Sacred Space",
    category: "Virtual Reality",
    image: "/placeholder.svg?height=600&width=800"
  }
]

export function Projects() {
  return (
    <section className="py-32 bg-neutral-900">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <span className="text-lime-300 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Our Work
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 text-white ${playfair.className}`}>
            Divine Creations
          </h2>
          <p className="text-neutral-300 max-w-2xl mx-auto font-mono">
            Witness the manifestation of our sacred collaborations
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className="group cursor-pointer"
            >
              <div className="relative overflow-hidden rounded-2xl">
                <Image
                  src={project.image}
                  alt={project.title}
                  width={800}
                  height={600}
                  className="transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8">
                  <span className="text-lime-300 text-sm tracking-widest uppercase mb-2 inline-block font-mono">
                    {project.category}
                  </span>
                  <h3 className={`text-2xl font-bold text-white ${playfair.className}`}>
                    {project.title}
                  </h3>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

