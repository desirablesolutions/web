'use client'

import { motion } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { ParallaxTilt } from './ui/parallax-tilt'
import { NeumorphicCard } from './ui/neumorphic-card'
import { Heart, Users, Globe, Target, Award, Zap } from 'lucide-react'

const campaigns = [
  {
    icon: Heart,
    title: "Divine Health Initiative",
    description: "Empowering communities through wellness technology",
    metrics: {
      impact: "50K+ Lives",
      reach: "Global",
      status: "Active"
    }
  },
  {
    icon: Users,
    title: "Sacred Education Program",
    description: "Bridging digital divides in spiritual learning",
    metrics: {
      impact: "100K+ Students",
      reach: "25 Countries",
      status: "Expanding"
    }
  },
  {
    icon: Globe,
    title: "Earth Harmony Project",
    description: "Sustainable technology for environmental balance",
    metrics: {
      impact: "30+ Initiatives",
      reach: "5 Continents",
      status: "Ongoing"
    }
  },
  {
    icon: Target,
    title: "Unity Through Technology",
    description: "Connecting diverse communities digitally",
    metrics: {
      impact: "1M+ Users",
      reach: "Worldwide",
      status: "Growing"
    }
  },
  {
    icon: Award,
    title: "Divine Innovation Fund",
    description: "Supporting spiritual tech startups",
    metrics: {
      impact: "20+ Startups",
      reach: "Global",
      status: "Active"
    }
  },
  {
    icon: Zap,
    title: "Sacred Energy Solutions",
    description: "Clean tech for sustainable futures",
    metrics: {
      impact: "40% Reduction",
      reach: "12 Cities",
      status: "Scaling"
    }
  }
]

export function Campaigns() {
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
          <span className="text-lime-400 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Our Campaigns
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 text-white ${playfair.className}`}>
            Divine Impact
          </h2>
          <p className="text-neutral-400 max-w-2xl mx-auto font-mono">
            Transformative initiatives that merge technology with spiritual purpose
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {campaigns.map((campaign, index) => (
            <ParallaxTilt key={campaign.title}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
              >
                <NeumorphicCard className="p-8">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl bg-lime-400/10 flex items-center justify-center mb-6">
                      <campaign.icon className="w-6 h-6 text-lime-400" />
                    </div>
                    <h3 className={`text-xl font-bold mb-3 text-white ${playfair.className}`}>
                      {campaign.title}
                    </h3>
                    <p className="text-neutral-400 font-mono text-sm mb-6">
                      {campaign.description}
                    </p>
                    <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10">
                      <div>
                        <p className="text-xs text-neutral-500 font-mono mb-1">Impact</p>
                        <p className="text-sm text-lime-400 font-mono">{campaign.metrics.impact}</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500 font-mono mb-1">Reach</p>
                        <p className="text-sm text-lime-400 font-mono">{campaign.metrics.reach}</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500 font-mono mb-1">Status</p>
                        <p className="text-sm text-lime-400 font-mono">{campaign.metrics.status}</p>
                      </div>
                    </div>
                  </div>
                </NeumorphicCard>
              </motion.div>
            </ParallaxTilt>
          ))}
        </div>
      </div>
    </section>
  )
}

