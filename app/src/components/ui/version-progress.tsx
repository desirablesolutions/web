'use client'

import { motion } from 'framer-motion'
import { HolographicCard } from './holographic-card'
import { DataStream } from './data-stream'

interface VersionProgressProps {
  currentVersion: string
  targetVersion: string
  features: string[]
  progress: number
}

export function VersionProgress({
  currentVersion,
  targetVersion,
  features,
  progress
}: VersionProgressProps) {
  return (
    <HolographicCard className="p-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-neutral-500 font-mono">Version Progress</p>
            <div className="flex items-baseline gap-2">
              <p className="text-lg font-mono text-emerald-400">v{currentVersion}</p>
              <p className="text-sm font-mono text-neutral-500">→ v{targetVersion}</p>
            </div>
          </div>
          <DataStream
            value={progress}
            suffix="%"
            className="text-lg font-mono text-emerald-400"
            duration={2}
          />
        </div>
        <div className="h-2 bg-neutral-900 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-emerald-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <div className="space-y-2">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <p className="text-xs text-neutral-400 font-mono">{feature}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </HolographicCard>
  )
}

