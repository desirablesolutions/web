'use client'

import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { MouseEvent, useState } from 'react'
import { Cpu, Palette, LineChart, Leaf, Users, Globe, ArrowRight, Sparkles } from 'lucide-react'
import { Component } from './ui/component'
import { OrganicCard } from './ui/organic-card'
import { VersionBadge } from './ui/version-badge'
import { ThemeAwareParticles } from './ui/theme-aware-particles'
import Image from 'next/image'

const services = [
{
  icon: Cpu,
  title: "Engineering Excellence",
  description: "Cutting-edge solutions powered by divine innovation",
  gradient: "from-emerald-500/20 via-emerald-500/10 to-emerald-500/0",
  image: "https://images.unsplash.com/photo-1518432031352-d6fc5c10da5a?q=80&w=1974&auto=format&fit=crop",
  stats: {
    projects: "150+",
    satisfaction: "99.9%",
    uptime: "99.99%"
  }
},
{
  icon: Palette,
  title: "Divine Design",
  description: "Crafting experiences that transcend the ordinary",
  gradient: "from-fuchsia-500/20 via-fuchsia-500/10 to-fuchsia-500/0",
  image: "https://images.unsplash.com/photo-1545235617-9465d2a55698?q=80&w=2080&auto=format&fit=crop",
  stats: {
    designs: "500+",
    awards: "25+",
    satisfaction: "100%"
  }
},
{
  icon: LineChart,
  title: "Strategic Growth",
  description: "Data-driven insights for celestial success",
  gradient: "from-amber-500/20 via-amber-500/10 to-amber-500/0",
  image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop",
  stats: {
    growth: "300%",
    roi: "5x",
    clients: "50+"
  }
},
{
  icon: Leaf,
  title: "Sustainable Future",
  description: "Harmonizing technology with nature's wisdom",
  gradient: "from-emerald-500/20 via-emerald-500/10 to-emerald-500/0",
  image: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=2070&auto=format&fit=crop",
  stats: {
    impact: "-50%",
    renewable: "100%",
    trees: "1000+"
  }
},
{
  icon: Users,
  title: "Community Impact",
  description: "Building bridges across digital realms",
  gradient: "from-fuchsia-500/20 via-fuchsia-500/10 to-fuchsia-500/0",
  image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2070&auto=format&fit=crop",
  stats: {
    communities: "25+",
    members: "10k+",
    events: "100+"
  }
},
{
  icon: Globe,
  title: "Global Reach",
  description: "Connecting souls through technology",
  gradient: "from-amber-500/20 via-amber-500/10 to-amber-500/0",
  image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
  stats: {
    countries: "50+",
    languages: "20+",
    timezone: "24/7"
  }
}
]

function ServiceCard({ 
  service, 
  isActive, 
  onClick 
}: { 
  service: typeof services[0]
  isActive: boolean
  onClick: () => void
}) {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect()
    mouseX.set(clientX - left)
    mouseY.set(clientY - top)
  }

  const background = useMotionTemplate`radial-gradient(
    650px circle at ${mouseX}px ${mouseY}px,
    ${service.gradient},
    transparent 80%
  )`

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      className="group cursor-pointer perspective-1000"
    >
      <OrganicCard
        variant="primary"
        className={`p-8 transition-transform duration-500 transform-gpu ${
          isActive ? 'scale-105 rotate-y-180' : ''
        }`}
      >
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-all duration-300 group-hover:opacity-100"
          style={{ background }}
        />
        
        <div className={`relative transition-all duration-500 ${
          isActive ? 'opacity-0' : 'opacity-100'
        }`}>
          <service.icon className="h-8 w-8 text-emerald-400" />
          <h3 className={`mt-4 text-xl font-medium text-white ${playfair.className}`}>
            {service.title}
          </h3>
          <p className="mt-2 text-neutral-400 font-mono">
            {service.description}
          </p>
          <motion.div
            whileHover={{ x: 5 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-emerald-400"
          >
            Learn more
            <ArrowRight className="w-4 h-4" />
          </motion.div>
        </div>

        <div className={`absolute inset-0 transition-all duration-500 rotate-y-180 ${
          isActive ? 'opacity-100' : 'opacity-0'
        }`}>
          <div className="relative h-48 mb-6 rounded-lg overflow-hidden">
            <Image
              src={service.image}
              alt={service.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(service.stats).map(([key, value]) => (
              <div key={key} className="text-center">
                <p className="text-emerald-400 text-lg font-bold font-mono">
                  {value}
                </p>
                <p className="text-neutral-400 text-xs font-mono capitalize">
                  {key}
                </p>
              </div>
            ))}
          </div>
        </div>
      </OrganicCard>
    </motion.div>
  )
}

export function Services() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  return (
    <Component
      styles={{
        root: {
          light: 'bg-gradient-to-b from-white to-neutral-50 relative overflow-hidden',
          dark: 'bg-gradient-to-b from-neutral-950 to-neutral-900 relative overflow-hidden'
        }
      }}
    >
      <ThemeAwareParticles className="opacity-20" />
      <section className="py-32 relative">
        <VersionBadge version="2.5.0" position="top-right" />
        
        <div className="container mx-auto px-4 sm:px-6">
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
                  light: 'text-emerald-600',
                  dark: 'text-emerald-400'
                }
              }}
              className="text-sm tracking-widest uppercase mb-4 inline-block font-mono"
            >
              Our Services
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
              Divine Solutions
            </Component>
            <Component
              styles={{
                text: {
                  light: 'text-neutral-600',
                  dark: 'text-neutral-400'
                }
              }}
              className="text-lg max-w-2xl mx-auto font-mono"
            >
              Click on any service to reveal divine metrics
              <Sparkles className="inline-block ml-2 w-5 h-5 text-emerald-400" />
            </Component>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <ServiceCard
                key={service.title}
                service={service}
                isActive={activeIndex === index}
                onClick={() => setActiveIndex(activeIndex === index ? null : index)}
              />
            ))}
          </div>
        </div>
      </section>
    </Component>
  )
}

