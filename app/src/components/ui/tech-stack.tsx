'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

interface TechStackProps {
  technologies: {
    name: string
    icon: string
    color: string
  }[]
}

export function TechStack({ technologies }: TechStackProps) {
  return (
    <motion.div 
      className="flex flex-wrap gap-2"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ staggerChildren: 0.1 }}
    >
      {technologies.map((tech) => (
        <motion.div
          key={tech.name}
          className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/5 backdrop-blur-sm"
          whileHover={{ scale: 1.05 }}
          style={{ borderColor: tech.color }}
        >
          <Image
            src={tech.icon}
            alt={tech.name}
            width={16}
            height={16}
            className="rounded-full"
          />
          <span className="text-xs font-mono text-neutral-300">
            {tech.name}
          </span>
        </motion.div>
      ))}
    </motion.div>
  )
}

