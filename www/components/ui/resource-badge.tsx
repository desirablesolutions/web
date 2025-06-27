'use client'

import { motion } from 'framer-motion'
import { cn } from '../../controllers/lib/utils'
import { Book, Code, Video, FileText, Github, Clock, Signal, Users } from 'lucide-react'

type ResourceType = 'article' | 'video' | 'code' | 'document' | 'repository' | 'course'
type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

interface ResourceBadgeProps {
  type: ResourceType
  difficulty?: DifficultyLevel
  duration?: string
  engagement?: string
  className?: string
}

const typeConfig = {
  article: { icon: FileText, color: 'text-blue-400' },
  video: { icon: Video, color: 'text-red-400' },
  code: { icon: Code, color: 'text-green-400' },
  document: { icon: Book, color: 'text-yellow-400' },
  repository: { icon: Github, color: 'text-purple-400' },
  course: { icon: Users, color: 'text-pink-400' }
}

const difficultyConfig = {
  beginner: { color: 'bg-emerald-400/20 text-emerald-400', label: '🌱 Beginner' },
  intermediate: { color: 'bg-yellow-400/20 text-yellow-400', label: '⚡ Intermediate' },
  advanced: { color: 'bg-red-400/20 text-red-400', label: '🔥 Advanced' }
}

export function ResourceBadge({ 
  type, 
  difficulty, 
  duration, 
  engagement,
  className 
}: ResourceBadgeProps) {
  const TypeIcon = typeConfig[type].icon
  
  return (
    <motion.div
      className={cn(
        "inline-flex items-center gap-2 text-sm font-mono",
        className
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05 }}
    >
      <span className={cn(
        "flex items-center gap-1 px-2 py-1 rounded-full",
        "bg-white/5 backdrop-blur-sm"
      )}>
        <TypeIcon className={cn("w-4 h-4", typeConfig[type].color)} />
        <span className="capitalize">{type}</span>
      </span>

      {difficulty && (
        <span className={cn(
          "px-2 py-1 rounded-full text-xs",
          difficultyConfig[difficulty].color
        )}>
          {difficultyConfig[difficulty].label}
        </span>
      )}

      {duration && (
        <span className="flex items-center gap-1 text-xs text-neutral-400">
          <Clock className="w-3 h-3" />
          {duration}
        </span>
      )}

      {engagement && (
        <span className="flex items-center gap-1 text-xs text-neutral-400">
          <Signal className="w-3 h-3" />
          {engagement}
        </span>
      )}
    </motion.div>
  )
}

