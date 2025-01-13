'use client'

import { Component } from './ui/component'
import { playfair } from '@/lib/fonts'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { ThemeAwareParticles } from './ui/theme-aware-particles'
import { VersionBadge } from './ui/version-badge'
import { OrganicCard } from './ui/organic-card'
import { HolographicCard } from './ui/holographic-card'
import { DataStream } from './ui/data-stream'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Code2, GitBranch, FileCode2, Network, FlaskRoundIcon as Flask, Atom, Brain, Telescope, BookOpen, FileText, PenTool, ImageIcon, Users, Briefcase, Mail, Handshake, Github, Twitter, Linkedin, Youtube, Instagram, ArrowUp, Globe, Clock, Download, AppWindow, Languages, Send, MapPin, Phone, ChevronDown, Apple, SmartphoneIcon as Android, Star, Cpu, Database, HardDrive, Shield, Workflow, Search } from 'lucide-react'
import { useState, useRef } from 'react'
import { MasonryGrid } from '@/components/ui/masonry-grid'
import { VersionProgress } from '@/components/ui/version-progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TypeIcon as type, LucideIcon } from 'lucide-react'

interface SocialCardProps {
  link: {
    icon: LucideIcon;
    label: string;
    href: string;
    stats?: Record<string, string>;
    metadata?: {
      version: string;
      compatibility: string;
      description: string;
    };
  };
  isHovered: boolean;
}

interface AppDownloadLink {
  icon: LucideIcon;
  label: string;
  href: string;
  onClick?: () => void;
  metadata: {
    version: string;
    compatibility: string;
    description: string;
  };
}

const appDownloadLinks: AppDownloadLink[] = [
  {
    icon: Apple,
    label: "App Store",
    href: "https://example.com/app-store",
    metadata: {
      version: "3.0.0",
      compatibility: "iOS 14+",
      description: "Download our app for iOS devices."
    }
  },
  {
    icon: Android,
    label: "Play Store",
    href: "https://example.com/play-store",
    metadata: {
      version: "3.0.0",
      compatibility: "Android 8+",
      description: "Download our app for Android devices."
    }
  },
  {
    icon: Download,
    label: "PWA",
    href: "#", // Or a link to instructions
    onClick: () => {
      // Add logic to trigger PWA installation prompt
      if (typeof window !== 'undefined' && 'navigator' in window && 'serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(registration => {
          registration.update()
        })
      }
    },
    metadata: {
      version: "3.0.0",
      compatibility: "Modern Browsers",
      description: "Install our Progressive Web App for offline access and enhanced performance."
    }
  }
]


function SocialCard({ link, isHovered }: SocialCardProps) {
  return (
    <AnimatePresence>
      {isHovered && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          className="absolute bottom-full mb-6 left-1/2 -translate-x-1/2 z-50"
        >
          <HolographicCard className="p-6 w-72">
            <div className="space-y-4">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-400/10 mb-3">
                  <link.icon className="w-6 h-6 text-emerald-400" />
                </div>
                <p className="text-sm font-medium text-white">{link.label}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(link.metadata || link.stats || {}).map(([key, value]) => (
                  <motion.div
                    key={key}
                    className="p-2 rounded-lg bg-neutral-900/50 backdrop-blur-sm hover:bg-neutral-800/50 transition-colors"
                    whileHover={{ scale: 1.05 }}
                  >
                     <p className="text-sm text-emerald-400 font-mono mb-1">{value}</p>
                     <p className="text-xs text-neutral-500 capitalize font-mono">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </HolographicCard>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const cloudInfrastructure = {
  regions: [
    { name: 'US East', status: 'operational', uptime: '99.999%', instances: 245 },
    { name: 'EU West', status: 'operational', uptime: '99.995%', instances: 189 },
    { name: 'Asia Pacific', status: 'operational', uptime: '99.998%', instances: 203 },
    { name: 'South America', status: 'degraded', uptime: '99.95%', instances: 92 },
  ],
  services: [
    { name: 'Compute', healthy: 1250, total: 1250, type: 'primary' },
    { name: 'Storage', healthy: 890, total: 900, type: 'secondary' },
    { name: 'Database', healthy: 378, total: 380, type: 'primary' },
    { name: 'Analytics', healthy: 245, total: 245, type: 'secondary' }
  ],
  metrics: {
    totalInstances: 3242,
    availabilityZones: 42,
    datacenters: 21,
    networkCapacity: '640 Tbps'
  }
}

const serviceStatuses = [
  { icon: Cpu, label: 'Compute Engine', status: 'operational', latency: '23ms' },
  { icon: Database, label: 'Managed Database', status: 'operational', latency: '18ms' },
  { icon: HardDrive, label: 'Object Storage', status: 'operational', latency: '35ms' },
  { icon: Network, label: 'Global Network', status: 'operational', latency: '42ms' },
  { icon: Shield, label: 'Security Services', status: 'operational', latency: '12ms' },
  { icon: Workflow, label: 'Serverless', status: 'degraded', latency: '86ms' }
]

const InfrastructureStatus = () => {
  return (
    <div className="grid gap-4">
      {/* Region Status Cards */}
      <motion.div className="relative">
        <motion.div
          className="absolute -top-7 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="text-xs font-mono text-emerald-400">Global Infrastructure Status</span>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-4">
          {cloudInfrastructure.regions.map((region) => (
            <HolographicCard
              key={region.name}
              className="transform-gpu hover:translate-z-8"
              depth={20}
            >
              <motion.div
                className="relative p-4"
                whileHover={{ scale: 1.02 }}
              >
                {/* Floating Region Label */}
                <motion.div
                  className="absolute -top-3 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span className="text-xs font-mono text-emerald-400">{region.name}</span>
                </motion.div>

                <div className="mt-2">
                  {/* Primary Stats */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${
                        region.status === 'operational' ? 'bg-emerald-400' : 'bg-amber-400'
                      }`} />
                      <span className="text-xs font-mono text-neutral-400">{region.uptime}</span>
                    </div>
                    <DataStream
                      value={region.instances}
                      suffix=" instances"
                      className="text-xs font-mono text-emerald-400"
                      duration={2}
                    />
                  </div>

                  {/* Hidden Stats (Revealed on Hover) */}
                  <motion.div
                    className="grid grid-cols-2 gap-2 overflow-hidden"
                    initial={{ opacity: 0, height: 0 }}
                    whileHover={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-2 rounded-lg bg-neutral-900/50">
                      <p className="text-[10px] font-mono text-neutral-500">Load</p>
                      <p className="text-xs font-mono text-emerald-400">
                        {Math.floor(Math.random() * 30 + 70)}%
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-neutral-900/50">
                      <p className="text-[10px] font-mono text-neutral-500">Latency</p>
                      <p className="text-xs font-mono text-emerald-400">
                        {Math.floor(Math.random() * 20 + 10)}ms
                      </p>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </HolographicCard>
          ))}
        </div>
      </motion.div>

      {/* Service Grid */}
      <HolographicCard className="p-4 transform-gpu hover:translate-z-8" depth={30}>
        <motion.div className="relative">
          {/* Floating Label */}
          <motion.div
            className="absolute -top-7 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-xs font-mono text-emerald-400">Service Health</span>
          </motion.div>

          <div className="grid grid-cols-3 gap-2">
            {serviceStatuses.map((service) => (
              <motion.div
                key={service.label}
                className="relative group"
                whileHover={{ scale: 1.05, zIndex: 1 }}
              >
                <div className="p-3 rounded-lg bg-neutral-900/50 cursor-pointer">
                  <div className="flex flex-col items-center gap-2">
                    <service.icon className={`w-4 h-4 ${
                      service.status === 'operational' ? 'text-emerald-400' : 'text-amber-400'
                    }`} />
                    
                    {/* Hover Stats Card */}
                    <motion.div
                      className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 p-2 rounded-lg bg-neutral-800/90 backdrop-blur-sm border border-neutral-700"
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      whileHover={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="text-xs font-mono text-neutral-300 text-center mb-1">{service.label}</p>
                      <div className="flex items-center justify-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          service.status === 'operational' ? 'bg-emerald-400' : 'bg-amber-400'
                        }`} />
                        <p className="text-xs font-mono text-emerald-400">{service.latency}</p>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </HolographicCard>

      {/* Metrics Summary */}
      <HolographicCard className="p-4 transform-gpu hover:translate-z-8" depth={25}>
        <motion.div className="relative">
          {/* Floating Label */}
          <motion.div
            className="absolute -top-7 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-xs font-mono text-emerald-400">Performance Metrics</span>
          </motion.div>

          <div className="grid grid-cols-2 gap-3">
            {Object.entries(cloudInfrastructure.metrics).map(([key, value]) => (
              <motion.div
                key={key}
                className="group relative p-3 rounded-lg bg-neutral-900/50 cursor-pointer overflow-hidden"
                whileHover={{ scale: 1.02 }}
              >
                <p className="text-xs font-mono text-neutral-500 mb-1 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </p>
                <p className="text-sm font-mono text-emerald-400">{value}</p>

                {/* Hover Effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent"
                  initial={{ x: '-100%' }}
                  whileHover={{ x: '100%' }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </HolographicCard>
    </div>
  )
}

function LanguageSelector() {
  const [search, setSearch] = useState('')
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null)
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null)

  const filteredLanguages = languageOptions
    .filter(lang =>
      (selectedRegion ? lang.region === selectedRegion : true) &&
      (search ?
        lang.name.toLowerCase().includes(search.toLowerCase()) ||
        lang.code.toLowerCase().includes(search.toLowerCase())
        : true
      )
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  const regions = Array.from(new Set(languageOptions.map(lang => lang.region)))

  const handleLanguageSelect = (langCode: string) => {
    setSelectedLanguage(langCode)
  }

  return (
    <HolographicCard className="transform-gpu hover:translate-z-8" depth={30}>
      <motion.div className="relative">
        {/* Floating Label */}
        <motion.div
          className="absolute -top-7 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="text-xs font-mono text-emerald-400">Language Preferences</span>
        </motion.div>

        <div className="p-4 space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <Input
                type="text"
                placeholder="Search languages..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 h-9 bg-neutral-900/50 border-neutral-800 text-sm"
              />
            </div>
            <Select
              value={selectedRegion || undefined}
              onValueChange={(value) => setSelectedRegion(value)}
              className="w-32"
            >
              <SelectTrigger className="h-9 bg-neutral-900/50 border-neutral-800">
                <SelectValue placeholder="Region" />
              </SelectTrigger>
              <SelectContent>
                {regions.map(region => (
                  <SelectItem key={region} value={region}>{region}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
            {filteredLanguages.map(lang => (
              <motion.button
                key={lang.code}
                onClick={() => handleLanguageSelect(lang.code)}
                className={`w-full p-2 rounded-lg bg-neutral-900/50 hover:bg-neutral-800/50 transition-colors flex items-center justify-between group ${
                  selectedLanguage === lang.code ? 'bg-emerald-400/20 ring-1 ring-emerald-400/50' : ''
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl" role="img" aria-label={lang.name}>
                    {lang.icon}
                  </span>
                  <div className="text-left">
                    <p className="text-sm font-medium text-neutral-200">{lang.name}</p>
                    <p className="text-xs text-neutral-500 font-mono">{lang.code.toUpperCase()}</p>
                  </div>
                </div>
                <span className="text-xs text-neutral-500 font-mono group-hover:text-emerald-400 transition-colors">
                  {lang.region}
                </span>
              </motion.button>
            ))}
          </div>

          {filteredLanguages.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-neutral-500">No languages found</p>
            </div>
          )}
        </div>
      </motion.div>
    </HolographicCard>
  )
}

const versionProgress = {
  currentVersion: "27.0.0",
  targetVersion: "32.0.0",
  features: [
    "Enhanced Cloud Infrastructure Monitoring",
    "Advanced Social Analytics",
    "Real-time Service Health",
    "Responsive Masonry Layout",
    "Improved Performance Metrics"
  ],
  progress: 85
}

const sections = [
  {
    id: "1.0",
    title: "Engineering",
    links: [
      { title: "Technical Services", href: "/services", icon: Code2 },
      { title: "Development Process", href: "/process", icon: GitBranch },
      { title: "API Documentation", href: "/api", icon: FileCode2 },
      { title: "System Architecture", href: "/architecture", icon: Network }
    ]
  },
  {
    id: "2.0",
    title: "Innovation",
    links: [
      { title: "Research Lab", href: "/lab", icon: Flask },
      { title: "Quantum Projects", href: "/quantum", icon: Atom },
      { title: "AI Initiatives", href: "/ai", icon: Brain },
      { title: "Future Vision", href: "/vision", icon: Telescope }
    ]
  },
  {
    id: "3.0",
    title: "Resources",
    links: [
      { title: "Knowledge Base", href: "/knowledge", icon: BookOpen },
      { title: "Case Studies", href: "/cases", icon: FileText },
      { title: "Divine Blog", href: "/blog", icon: PenTool },
      { title: "Media Kit", href: "/media", icon: ImageIcon }
    ]
  },
  {
    id: "4.0",
    title: "Company",
    links: [
      { title: "About Us", href: "/about", icon: Users },
      { title: "Careers", href: "/careers", icon: Briefcase },
      { title: "Contact", href: "/contact", icon: Mail },
      { title: "Partners", href: "/partners", icon: Handshake }
    ]
  }
]

const socialLinks = [
  { 
    icon: Github, 
    href: "https://github.com", 
    label: "GitHub",
    stats: { 
      stars: "15.2k", 
      forks: "2.3k", 
      contributors: "150+",
      repos: "89",
      pullRequests: "1.2k/week",
      issueResolution: "2.4 hours"
    }
  },
  { 
    icon: Twitter, 
    href: "https://twitter.com", 
    label: "Twitter",
    stats: { 
      followers: "50k+", 
      tweets: "10k+", 
      engagement: "25%",
      impressions: "2.1M/month",
      mentions: "850/day",
      responseTime: "15 mins"
    }
  },
  { 
    icon: Linkedin, 
    href: "https://linkedin.com", 
    label: "LinkedIn",
    stats: { 
      connections: "20k+", 
      employees: "100+", 
      growth: "+15%",
      jobApplicants: "2.5k/month",
      contentReach: "500k+",
      engagementRate: "12%"
    }
  },
  { 
    icon: Youtube, 
    href: "https://youtube.com", 
    label: "YouTube",
    stats: { 
      subscribers: "30k+", 
      videos: "200+", 
      views: "1M+",
      watchTime: "250k hours",
      avgRetention: "68%",
      engagement: "22%"
    }
  },
  { 
    icon: Instagram, 
    href: "https://instagram.com", 
    label: "Instagram",
    stats: { 
      followers: "40k+", 
      posts: "500+", 
      reach: "2M+",
      storyViews: "15k/day",
      reels: "100+",
      engagement: "18%"
    }
  }
]

const companyStats = [
  { value: 150, suffix: "+", label: "Team Members" },
  { value: 30, suffix: "+", label: "Countries" },
  { value: 500, suffix: "K+", label: "Users" },
  { value: 99.9, suffix: "%", label: "Uptime" }
]

const languageOptions = [
  { code: 'en', name: 'English', icon: '🇺🇸', region: 'Americas' },
  { code: 'es', name: 'Spanish', icon: '🇪🇸', region: 'Europe' },
  { code: 'fr', name: 'French', icon: '🇫🇷', region: 'Europe' },
  { code: 'de', name: 'German', icon: '🇩🇪', region: 'Europe' },
  { code: 'it', name: 'Italian', icon: '🇮🇹', region: 'Europe' },
  { code: 'pt', name: 'Portuguese', icon: '🇵🇹', region: 'Europe' },
  { code: 'nl', name: 'Dutch', icon: '🇳🇱', region: 'Europe' },
  { code: 'ru', name: 'Russian', icon: '🇷🇺', region: 'Europe' },
  { code: 'ja', name: 'Japanese', icon: '🇯🇵', region: 'Asia' },
  { code: 'ko', name: 'Korean', icon: '🇰🇷', region: 'Asia' },
  { code: 'zh', name: 'Chinese', icon: '🇨🇳', region: 'Asia' },
  { code: 'hi', name: 'Hindi', icon: '🇮🇳', region: 'Asia' },
  { code: 'ar', name: 'Arabic', icon: '🇸🇦', region: 'Middle East' },
  { code: 'he', name: 'Hebrew', icon: '🇮🇱', region: 'Middle East' },
  { code: 'tr', name: 'Turkish', icon: '🇹🇷', region: 'Middle East' },
  { code: 'th', name: 'Thai', icon: '🇹🇭', region: 'Asia' },
  { code: 'vi', name: 'Vietnamese', icon: '🇻🇳', region: 'Asia' },
  { code: 'id', name: 'Indonesian', icon: '🇮🇩', region: 'Asia' },
  { code: 'ms', name: 'Malay', icon: '🇲🇾', region: 'Asia' },
  { code: 'fil', name: 'Filipino', icon: '🇵🇭', region: 'Asia' }
]

export function Footer() {
  const [hoveredSocial, setHoveredSocial] = useState<string | null>(null)
  const [selectedLanguage, setSelectedLanguage] = useState(languageOptions[0])
  const [email, setEmail] = useState("")
  const footerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end start"]
  })

  const topSectionY = useTransform(scrollYProgress, [0, 1], [100, -100])
  const topSectionRotateX = useTransform(scrollYProgress, [0, 1], [10, -10])
  const middleSectionY = useTransform(scrollYProgress, [0, 1], [75, -75])
  const middleSectionRotateX = useTransform(scrollYProgress, [0, 1], [7.5, -7.5])
  const bottomSectionY = useTransform(scrollYProgress, [0, 1], [50, -50])
  const bottomSectionRotateX = useTransform(scrollYProgress, [0, 1], [5, -5])

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    setEmail("")
  }

  return (
    <Component
      styles={{
        root: {
          light: 'bg-gradient-to-b from-white to-neutral-50 border-t border-neutral-200',
          dark: 'bg-gradient-to-b from-neutral-950 to-black border-t border-neutral-800'
        }
      }}
      className="relative py-32 overflow-hidden perspective-1000"
      ref={footerRef}
    >
      <ThemeAwareParticles className="opacity-20" />

      <div className="container mx-auto px-4 md:px-6">
        {/* Navigation Links - Now at the top */}
        <motion.div
          style={{
            y: topSectionY,
            rotateX: topSectionRotateX,
            transformStyle: "preserve-3d"
          }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20"
        >
          {sections.map((section, index) => (
            <OrganicCard
              key={section.id}
              variant={index % 3 === 0 ? 'primary' : index % 3 === 1 ? 'secondary' : 'accent'}
              shape={index % 3 === 0 ? 'blob1' : index % 3 === 1 ? 'blob2' : 'blob3'}
              className="p-6 transform-gpu hover:translate-z-8 transition-all duration-500"
              hasHover={true}
            >
              <div className="mb-4">
                <Component
                  styles={{
                    text: {
                      light: 'text-neutral-400',
                      dark: 'text-neutral-500'
                    }
                  }}
                  className="text-sm font-mono"
                >
                  {section.id}
                </Component>
                <Component
                  styles={{
                    text: {
                      light: 'text-neutral-900',
                      dark: 'text-white'
                    }
                  }}
                  className={`text-lg font-medium mt-1 ${playfair.className}`}
                >
                  {section.title}
                </Component>
              </div>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.title}>
                    <motion.a
                      href={link.href}
                      className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-all group"
                      whileHover={{ x: 5 }}
                    >
                      <div className="w-6 h-6 rounded-lg bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-colors">
                        <link.icon className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <span className="font-mono text-xs">{link.title}</span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </OrganicCard>
          ))}
        </motion.div>

        {/* Version Progress */}
        <div className="mb-12">
          <VersionProgress {...versionProgress} />
        </div>

        {/* Masonry Grid for all other widgets */}
        <MasonryGrid 
          columns={3} 
          gap={16}
          className="mb-20"
        >
          {/* Infrastructure Status Widgets */}
          <InfrastructureStatus />

          {/* Service Status Indicators */}
          {serviceStatuses.map((service) => (
            <HolographicCard
              key={service.label}
              className="p-4 transform-gpu hover:translate-z-8"
              depth={20}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-neutral-900/50 flex items-center justify-center">
                  <service.icon className={`w-4 h-4 ${
                    service.status === 'operational' ? 'text-emerald-400' : 'text-amber-400'
                  }`} />
                </div>
                <div>
                  <p className="text-xs font-mono text-neutral-300">{service.label}</p>
                  <p className="text-xs font-mono text-emerald-400">Latency: {service.latency}</p>
                </div>
              </div>
            </HolographicCard>
          ))}

          {/* Newsletter */}
          <HolographicCard 
            className="p-6 transform-gpu hover:translate-z-8"
            depth={30}
          >
            <motion.div
              className="absolute -top-7 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="text-xs font-mono text-emerald-400">Newsletter Subscription</span>
            </motion.div>
            <div className="space-y-4">
              <h3 className={`text-lg font-bold text-white ${playfair.className}`}>
                Divine Newsletter
              </h3>
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 h-9 bg-neutral-900/50border-neutral-800 text-sm"
                  />
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-9 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 group text-sm"
                >
                  <Send className="w-3 h-3 mr-2 group-hover:translate-x-1 transition-transform" />
                  Subscribe
                </Button>
              </form>
            </div>
          </HolographicCard>

          {/* Language Selector */}
          <LanguageSelector />
        </MasonryGrid>

        {/* Footer Bottom - Keep existing social links and copyright section */}
        <motion.div
          style={{
            y: bottomSectionY,
            rotateX: bottomSectionRotateX,
            transformStyle: "preserve-3d"
          }}
          className="border-t border-neutral-800 pt-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            {/* Social Links & App Download Links */}
            <div className="flex items-center gap-16"> {/* Increased gap from 8 to 16 */}
              {/* Social Links Section */}
              <div className="relative">
                <motion.div
                  className="absolute -top-7 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span className="text-xs font-mono text-emerald-400">Connect With Us</span>
                </motion.div>
                <div className="flex items-center gap-6"> {/* Increased gap from 4 to 6 */}
                  {socialLinks.map((link, index) => (
                    <div key={link.label} className="relative">
                      <div className="flex items-center gap-2">
                        {index > 0 && (
                          <span className="w-1 h-1 rounded-full bg-neutral-800" />
                        )}
                        <motion.a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-2 rounded-lg hover:bg-neutral-800/50 transition-colors group"
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          whileTap={{ scale: 0.9 }}
                          onHoverStart={() => setHoveredSocial(link.label)}
                          onHoverEnd={() => setHoveredSocial(null)}
                        >
                          <link.icon className="w-4 h-4 text-neutral-400 group-hover:text-emerald-400 transition-colors" />
                          <span className="sr-only">{link.label}</span>
                        </motion.a>
                      </div>
                      <SocialCard 
                        link={link} 
                        isHovered={hoveredSocial === link.label} 
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* App Download Links Section */}
              <div className="relative">
                <motion.div
                  className="absolute -top-7 left-4 px-2 py-1 rounded-full bg-neutral-900/80 backdrop-blur-sm border border-neutral-800"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span className="text-xs font-mono text-emerald-400">Download Our App</span>
                </motion.div>
                <div className="flex items-center gap-6"> {/* Increased gap from 4 to 6 */}
                  {appDownloadLinks.map((link, index) => (
                    <div key={link.label} className="relative">
                      <div className="flex items-center gap-2">
                        {index > 0 && (
                          <span className="w-1 h-1 rounded-full bg-neutral-800" />
                        )}
                        <motion.button
                          onClick={link.onClick}
                          className="block p-2 rounded-lg hover:bg-neutral-800/50 transition-colors group"
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          whileTap={{ scale: 0.9 }}
                          onHoverStart={() => setHoveredSocial(link.label)}
                          onHoverEnd={() => setHoveredSocial(null)}
                        >
                          <link.icon className="w-4 h-4 text-neutral-400 group-hover:text-emerald-400 transition-colors" />
                          <span className="sr-only">{link.label}</span>
                        </motion.button>
                      </div>
                      <SocialCard 
                        link={link} 
                        isHovered={hoveredSocial === link.label} 
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Copyright & Version */}
            <div className="flex items-center gap-4">
              <Component
                styles={{
                  text: {
                    light: 'text-neutral-500',
                    dark: 'text-neutral-400'
                  }
                }}
                className="text-xs flex items-center gap-3 font-mono"
              >
                <VersionBadge version={versionProgress.currentVersion} />
                © {new Date().getFullYear()} Desirable Solutions
              </Component>

              <motion.button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="group flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400 hover:from-emerald-500/30 hover:to-cyan-500/30 transition-all"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ArrowUp className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />
                <span className="sr-only">Back to top</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </Component>
  )
}

