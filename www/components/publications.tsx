'use client'

import { motion } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { ParallaxTilt } from './ui/parallax-tilt'
import { NeumorphicCard } from './ui/neumorphic-card'
import { Book, FileText, Newspaper, ScrollText } from 'lucide-react'
import Image from 'next/image'

const publications = [
  {
    icon: Book,
    title: "Sacred Technology: A Divine Perspective",
    type: "Book",
    author: "Dr. Sarah Divine",
    date: "2024",
    description: "An exploration of technology's role in spiritual evolution",
    image: "/placeholder.svg?height=400&width=300"
  },
  {
    icon: FileText,
    title: "The Future of Divine Computing",
    type: "Research Paper",
    author: "Michael Light, PhD",
    date: "2024",
    description: "Quantum computing meets spiritual consciousness",
    image: "/placeholder.svg?height=400&width=300"
  },
  {
    icon: Newspaper,
    title: "Bridging Worlds: Tech & Spirit",
    type: "Journal Article",
    author: "Elena Grace",
    date: "2024",
    description: "Understanding the intersection of technology and spirituality",
    image: "/placeholder.svg?height=400&width=300"
  },
  {
    icon: ScrollText,
    title: "Divine Patterns in Digital Design",
    type: "Whitepaper",
    author: "James Wisdom",
    date: "2024",
    description: "Sacred geometry in modern interface design",
    image: "/placeholder.svg?height=400&width=300"
  }
]

export function Publications() {
  return (
    <section className="py-32 bg-neutral-950">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <span className="text-lime-400 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Our Publications
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 text-white ${playfair.className}`}>
            Divine Knowledge
          </h2>
          <p className="text-neutral-400 max-w-2xl mx-auto font-mono">
            Sharing wisdom through research and literature
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {publications.map((pub, index) => (
            <ParallaxTilt key={pub.title}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
              >
                <NeumorphicCard className="group cursor-pointer overflow-hidden">
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <Image
                      src={pub.image}
                      alt={pub.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/50 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <pub.icon className="w-4 h-4 text-lime-400" />
                        <span className="text-xs text-lime-400 font-mono uppercase tracking-wider">
                          {pub.type}
                        </span>
                      </div>
                      <h3 className={`text-lg font-bold mb-2 text-white ${playfair.className}`}>
                        {pub.title}
                      </h3>
                      <p className="text-sm text-neutral-400 font-mono mb-4">
                        {pub.description}
                      </p>
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-neutral-400">{pub.author}</span>
                        <span className="text-lime-400">{pub.date}</span>
                      </div>
                    </div>
                  </div>
                </NeumorphicCard>
              </motion.div>
            </ParallaxTilt>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <button className="px-8 py-3 bg-lime-400/10 text-lime-400 rounded-full font-mono hover:bg-lime-400/20 transition-colors">
            View All Publications
          </button>
        </motion.div>
      </div>
    </section>
  )
}

