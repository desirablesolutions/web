'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { HolographicCard } from './ui/holographic-card'
import { ParallaxTilt } from './ui/parallax-tilt'
import { useState, useRef } from 'react'
import { Github, Linkedin, Twitter, Mail, Globe, Award, Users, BookOpen } from 'lucide-react'
import Image from 'next/image'
import { OrganicCard } from './ui/organic-card'

const agents = [
  {
    name: "Dr. Sarah Divine",
    role: "Chief Innovation Officer",
    image: "/placeholder.svg?height=400&width=400",
    bio: "Leading quantum computing initiatives with divine inspiration",
    expertise: ["Quantum Computing", "AI Ethics", "Neural Networks"],
    stats: {
      papers: "45+",
      patents: "12",
      projects: "120+"
    },
    achievements: [
      "🏆 Tech Innovator of the Year 2024",
      "📚 Published in Nature Quantum",
      "🎓 PhD in Quantum Computing"
    ],
    social: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      twitter: "https://twitter.com"
    }
  },
  {
    name: "Michael Light",
    role: "Director of Divine Solutions",
    image: "/placeholder.svg?height=400&width=400",
    bio: "Bridging technology and consciousness through innovative solutions",
    expertise: ["Solution Architecture", "Spiritual Computing", "Cloud Systems"],
    stats: {
      solutions: "200+",
      clients: "50+",
      satisfaction: "100%"
    },
    achievements: [
      "💫 Solution Architect of the Year",
      "🌟 Cloud Excellence Award",
      "🎯 Perfect Client Satisfaction"
    ],
    social: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      twitter: "https://twitter.com"
    }
  },
  {
    name: "Elena Grace",
    role: "Head of Divine Research",
    image: "/placeholder.svg?height=400&width=400",
    bio: "Exploring the frontiers of consciousness and computation",
    expertise: ["Quantum Research", "Consciousness Studies", "Data Science"],
    stats: {
      research: "30+",
      discoveries: "15",
      grants: "$10M+"
    },
    achievements: [
      "🔬 Breakthrough Research Award",
      "📊 Data Science Innovation",
      "🎓 Multiple Research Grants"
    ],
    social: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      twitter: "https://twitter.com"
    }
  }
]

const teamStats = [
  {
    icon: Award,
    value: "150+",
    label: "Awards & Recognition"
  },
  {
    icon: Users,
    value: "50+",
    label: "Divine Experts"
  },
  {
    icon: BookOpen,
    value: "200+",
    label: "Publications"
  },
  {
    icon: Globe,
    value: "30+",
    label: "Countries"
  }
]

interface AgentCardProps {
  agent: typeof agents[0]
  isSelected: boolean
  onClick: () => void
}

function AgentCard({ agent, isSelected, onClick }: AgentCardProps) {
  return (
    <ParallaxTilt>
      <HolographicCard
        className="p-6 cursor-pointer"
        depth={isSelected ? 60 : 40}
        intensity={isSelected ? 2 : 1}
      >
        <div className="relative" onClick={onClick}>
          <div className="relative h-64 mb-6 rounded-xl overflow-hidden">
            <Image
              src={agent.image}
              alt={agent.name}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/50 to-transparent" />
            
            <motion.div
              className="absolute bottom-0 left-0 right-0 p-4"
              initial={false}
              animate={isSelected ? { y: 0 } : { y: 20 }}
            >
              <h3 className={`text-xl font-bold text-white mb-1 ${playfair.className}`}>
                {agent.name}
              </h3>
              <p className="text-sm text-emerald-400 font-mono">
                {agent.role}
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={false}
            animate={isSelected ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="text-neutral-400 font-mono text-sm mb-6">
              {agent.bio}
            </p>

            <div className="space-y-6">
              <div>
                <p className="text-xs text-neutral-500 font-mono mb-2">Expertise</p>
                <div className="flex flex-wrap gap-2">
                  {agent.expertise.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-full bg-emerald-400/10 text-emerald-400 text-xs font-mono"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {Object.entries(agent.stats).map(([key, value]) => (
                  <div key={key} className="text-center">
                    <p className="text-emerald-400 font-mono font-bold">
                      {value}
                    </p>
                    <p className="text-xs text-neutral-500 font-mono capitalize">
                      {key}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {agent.achievements.map((achievement, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="text-sm text-neutral-300 font-mono"
                  >
                    {achievement}
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center gap-4 pt-4 border-t border-neutral-800">
                {Object.entries(agent.social).map(([platform, url]) => {
                  const Icon = {
                    github: Github,
                    linkedin: Linkedin,
                    twitter: Twitter
                  }[platform as keyof typeof agent.social]

                  return (
                    <motion.a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-neutral-400 hover:text-emerald-400 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Icon className="w-5 h-5" />
                    </motion.a>
                  )
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </HolographicCard>
    </ParallaxTilt>
  )
}

export function Agents() {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  return (
    <section
      ref={containerRef}
      className="py-32 bg-neutral-950 relative overflow-hidden"
    >
      {/* Animated background elements */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(52, 211, 153, 0.15), transparent 80%)",
          scale: useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.2, 0.8]),
          opacity: useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0])
        }}
      />

      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-20"
          style={{
            opacity: useTransform(scrollYProgress, [0, 0.2], [0, 1]),
            y: useTransform(scrollYProgress, [0, 0.2], [100, 0])
          }}
        >
          <span className="text-emerald-400 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Our Team
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 text-white ${playfair.className}`}>
            Divine Agents
          </h2>
          <p className="text-neutral-400 max-w-2xl mx-auto font-mono">
            Meet our visionary team of technology and consciousness experts
          </p>
        </motion.div>

        {/* Team Stats */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20"
          style={{
            opacity: useTransform(scrollYProgress, [0.1, 0.3], [0, 1]),
            y: useTransform(scrollYProgress, [0.1, 0.3], [50, 0])
          }}
        >
          {teamStats.map((stat, index) => (
            <OrganicCard
              key={index}
              variant={index % 2 === 0 ? 'primary' : 'secondary'}
              className="p-6 text-center"
              hasHover={false}
            >
              <div className="flex justify-center mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-emerald-400" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
              <p className="text-sm text-neutral-400 font-mono">{stat.label}</p>
            </OrganicCard>
          ))}
        </motion.div>

        {/* Agent Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {agents.map((agent) => (
            <motion.div
              key={agent.name}
              style={{
                opacity: useTransform(
                  scrollYProgress,
                  [0.2, 0.4, 0.8, 1],
                  [0, 1, 1, 0]
                ),
                y: useTransform(
                  scrollYProgress,
                  [0.2, 0.4, 0.8, 1],
                  [100, 0, 0, 100]
                )
              }}
            >
              <AgentCard
                agent={agent}
                isSelected={selectedAgent === agent.name}
                onClick={() => setSelectedAgent(
                  selectedAgent === agent.name ? null : agent.name
                )}
              />
            </motion.div>
          ))}
        </div>

        {/* Contact CTA */}
        <motion.div
          className="mt-20 text-center"
          style={{
            opacity: useTransform(scrollYProgress, [0.7, 0.8], [0, 1]),
            y: useTransform(scrollYProgress, [0.7, 0.8], [50, 0])
          }}
        >
          <OrganicCard
            variant="primary"
            className="inline-flex items-center gap-2 px-6 py-3"
          >
            <Mail className="w-5 h-5 text-emerald-400" />
            <span className="text-white font-mono">Connect with our team</span>
          </OrganicCard>
        </motion.div>
      </div>
    </section>
  )
}

