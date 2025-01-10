'use client'

import { Component } from './ui/component'
import { playfair } from '@/lib/fonts'
import { motion } from 'framer-motion'
import { ThemeAwareParticles } from './ui/theme-aware-particles'
import { VersionBadge } from './ui/version-badge'
import { OrganicCard } from './ui/organic-card'

const sections = [
  {
    id: "1.0",
    title: "Engineering",
    links: [
      { title: "Technical Services", href: "/services" },
      { title: "Development Process", href: "/process" },
    ]
  },
  {
    id: "2.0",
    title: "Design",
    links: [
      { title: "UX/UI Design", href: "/design" },
      { title: "Brand Identity", href: "/branding" },
    ]
  },
  {
    id: "3.0",
    title: "Marketing",
    links: [
      { title: "Digital Strategy", href: "/strategy" },
      { title: "Content Creation", href: "/content" },
    ]
  },
  {
    id: "4.0",
    title: "Non-profit",
    links: [
      { title: "Non-Profit Work", href: "/non-profit" },
      { title: "Case Studies", href: "/cases" },
    ]
  }
]

export function Footer() {
  return (
    <Component
      styles={{
        root: {
          light: 'bg-white border-t border-neutral-200',
          dark: 'bg-neutral-950 border-t border-neutral-800'
        }
      }}
      className="relative py-20 overflow-hidden"
    >
      <ThemeAwareParticles className="opacity-30" />
      <VersionBadge version="1.0.0" position="bottom-right" />

      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {sections.map((section, index) => (
            <OrganicCard
              key={section.id}
              variant={index % 3 === 0 ? 'primary' : index % 3 === 1 ? 'secondary' : 'accent'}
              shape={index % 3 === 0 ? 'blob1' : index % 3 === 1 ? 'blob2' : 'blob3'}
              className="p-6"
              hasHover={false}
            >
              <div className="mb-4">
                <Component
                  styles={{
                    text: {
                      light: 'text-neutral-400',
                      dark: 'text-neutral-500'
                    }
                  }}
                  className="text-sm"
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
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.title}>
                    <motion.a
                      href={link.href}
                      className="text-neutral-600 dark:text-neutral-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
                      whileHover={{ x: 5 }}
                    >
                      {link.title}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </OrganicCard>
          ))}
        </div>

        <div className="mt-20 flex flex-col md:flex-row justify-between items-center gap-4">
          <Component
            styles={{
              text: {
                light: 'text-neutral-500',
                dark: 'text-neutral-400'
              }
            }}
            className="text-sm"
          >
            © {new Date().getFullYear()} Desirable Solutions. All rights reserved.
          </Component>
          <motion.button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex items-center gap-2 px-4 py-2 text-sm text-neutral-500 dark:text-neutral-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
            whileHover={{ y: -2 }}
          >
            Go to top
            <Component
              styles={{
                root: {
                  light: 'bg-neutral-100 group-hover:bg-emerald-400',
                  dark: 'bg-neutral-800 group-hover:bg-emerald-400'
                }
              }}
              className="w-6 h-6 rounded-full transition-colors"
            />
          </motion.button>
        </div>
      </div>
    </Component>
  )
}

