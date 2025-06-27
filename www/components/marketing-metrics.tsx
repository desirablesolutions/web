'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { BarChartIcon as Chart, Target, TrendingUp, Users, Globe, ArrowUpRight, ArrowDownRight, Activity, Award } from 'lucide-react'
import { OrganicCard } from './ui/organic-card'
import { DataStream } from './ui/data-stream'
import { useRef } from 'react'

const metrics = [
  {
    title: "Global Reach",
    value: 142,
    suffix: "M",
    change: "+12.5%",
    trend: "up",
    icon: Globe,
    details: {
      regions: "42 Countries",
      engagement: "89% Active",
      growth: "+15% YoY"
    }
  },
  {
    title: "Conversion Rate",
    value: 28.6,
    suffix: "%",
    change: "+5.2%",
    trend: "up",
    icon: Target,
    details: {
      average: "Industry: 12%",
      retention: "92% Monthly",
      churn: "-2.1% YoY"
    }
  },
  {
    title: "Campaign ROI",
    value: 486,
    suffix: "%",
    change: "+32.1%",
    trend: "up",
    icon: TrendingUp,
    details: {
      campaigns: "126 Active",
      budget: "$12.4M",
      efficiency: "+28% QoQ"
    }
  },
  {
    title: "User Satisfaction",
    value: 98.2,
    suffix: "%",
    change: "-0.3%",
    trend: "down",
    icon: Users,
    details: {
      nps: "92 Score",
      reviews: "4.9/5.0",
      loyalty: "87% Repeat"
    }
  }
]

const awards = [
  "🏆 Best Tech Innovation 2024",
  "🌟 Leader in AI Solutions",
  "💫 Top Cloud Provider",
  "🎯 Excellence in Marketing"
]

export function MarketingMetrics() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  return (
    <section 
      ref={containerRef}
      className="py-32 bg-neutral-900 relative overflow-hidden"
    >
      {/* Background Elements */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute w-[500px] h-[500px] rounded-full bg-emerald-400/10 blur-3xl"
          style={{
            x: useTransform(scrollYProgress, [0, 1], ['-100%', '100%']),
            opacity: useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0])
          }}
        />
        <motion.div
          className="absolute right-0 w-[500px] h-[500px] rounded-full bg-emerald-400/10 blur-3xl"
          style={{
            x: useTransform(scrollYProgress, [0, 1], ['100%', '-100%']),
            opacity: useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0])
          }}
        />
      </div>

      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-20"
          style={{
            opacity: useTransform(scrollYProgress, [0, 0.2], [0, 1]),
            y: useTransform(scrollYProgress, [0, 0.2], [100, 0])
          }}
        >
          <span className="text-emerald-400 text-sm tracking-widest uppercase mb-4 inline-block font-mono">
            Marketing Excellence
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 text-white ${playfair.className}`}>
            Divine Metrics
          </h2>
          <p className="text-neutral-400 max-w-2xl mx-auto font-mono">
            Transcendent results through data-driven divine inspiration
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {metrics.map((metric, index) => (
            <motion.div
              key={metric.title}
              style={{
                opacity: useTransform(
                  scrollYProgress,
                  [0.1, 0.2, 0.8, 0.9],
                  [0, 1, 1, 0]
                ),
                y: useTransform(
                  scrollYProgress,
                  [0.1, 0.2, 0.8, 0.9],
                  [100, 0, 0, -100]
                )
              }}
            >
              <OrganicCard
                variant="primary"
                shape={index % 3 === 0 ? 'blob1' : index % 3 === 1 ? 'blob2' : 'blob3'}
                className="p-6"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="p-3 bg-emerald-400/10 rounded-xl">
                    <metric.icon className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div className="flex items-center gap-1 text-sm font-mono">
                    {metric.trend === 'up' ? (
                      <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-red-400" />
                    )}
                    <span className={metric.trend === 'up' ? 'text-emerald-400' : 'text-red-400'}>
                      {metric.change}
                    </span>
                  </div>
                </div>

                <h3 className="text-white font-medium mb-2">
                  {metric.title}
                </h3>

                <div className="mb-6">
                  <DataStream
                    value={metric.value}
                    suffix={metric.suffix}
                    className="text-3xl font-bold"
                    duration={3}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(metric.details).map(([key, value]) => (
                    <div key={key} className="text-center">
                      <p className="text-xs text-neutral-500 font-mono mb-1 capitalize">
                        {key}
                      </p>
                      <p className="text-sm text-emerald-400 font-mono">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </OrganicCard>
            </motion.div>
          ))}
        </div>

        {/* Awards Banner */}
        <motion.div
          className="relative overflow-hidden rounded-2xl bg-emerald-400/10 p-6"
          style={{
            opacity: useTransform(scrollYProgress, [0.3, 0.4, 0.8, 0.9], [0, 1, 1, 0]),
            scale: useTransform(scrollYProgress, [0.3, 0.4, 0.8, 0.9], [0.8, 1, 1, 0.8])
          }}
        >
          <div className="flex items-center gap-4 animate-scroll">
            {[...awards, ...awards].map((award, index) => (
              <div
                key={index}
                className="flex items-center gap-4 text-emerald-400 whitespace-nowrap"
              >
                <span className="text-lg font-mono">{award}</span>
                <Award className="w-5 h-5" />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

