'use client'

import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { useState, useEffect } from 'react'
import { ThemeToggle } from './theme-toggle'
import { Component } from './ui/component'
import { Menu, X } from 'lucide-react'
import { VersionBadge } from './ui/version-badge'
import { OrganicCard } from './ui/organic-card'

const navItems = [
  { label: 'Agents', href: '/process' },
  { label: 'Campaigns', href: '/projects' },
  { label: 'Help', href: '/services' },
  { label: 'Services', href: '/about' }
]

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <Component
      styles={{
        root: {
          light: `fixed top-0 w-full z-50 transition-colors duration-300 ${
            isScrolled ? 'bg-white/90 backdrop-blur-md' : 'bg-transparent'
          }`,
          dark: `fixed top-0 w-full z-50 transition-colors duration-300 ${
            isScrolled ? 'bg-neutral-950/90 backdrop-blur-md' : 'bg-transparent'
          }`
        }
      }}
    >
      <div className="container mx-auto px-6">
        <nav className="flex items-center justify-between h-20">
          <div className="relative">
            <Link 
              href="/" 
              className={`${playfair.className} text-2xl font-bold tracking-tight ${
                isScrolled ? 'text-neutral-900 dark:text-white' : 'text-white'
              }`}
            >
<img src="https://avatars.githubusercontent.com/u/111105900?s=48&v=4" className="h-12 w-12" />

            </Link>
            <div className="absolute -bottom-1 left-0">
              <VersionBadge version="3.0.0" />
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`font-mono text-sm tracking-wide hover:text-emerald-400 transition-colors ${
                  isScrolled ? 'text-neutral-600 dark:text-neutral-400' : 'text-white/80'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <ThemeToggle />
            <OrganicCard
              variant="primary"
              className="px-6 py-2"
              hasHover={true}
            >
              <span className="font-mono text-sm text-emerald-50">Start Project</span>
            </OrganicCard>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            <ThemeToggle />
            <OrganicCard
              variant="primary"
              className="p-2"
              hasHover={true}
              onClickEvent={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-emerald-400" />
              ) : (
                <Menu className="w-6 h-6 text-emerald-400" />
              )}
            </OrganicCard>
          </div>
        </nav>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <Component
              styles={{
                root: {
                  light: 'absolute inset-x-0 top-full bg-white/90 backdrop-blur-md border-b border-neutral-200',
                  dark: 'absolute inset-x-0 top-full bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800'
                }
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="container mx-auto px-6 py-4"
              >
                <div className="flex flex-col space-y-4">
                  {navItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="font-mono text-sm tracking-wide hover:text-emerald-400 transition-colors text-neutral-600 dark:text-neutral-400"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <OrganicCard
                    variant="primary"
                    className="px-6 py-2 text-center"
                    hasHover={true}
                  >
                    <span className="font-mono text-sm text-emerald-50">Start Project</span>
                  </OrganicCard>
                </div>
              </motion.div>
            </Component>
          )}
        </AnimatePresence>
      </div>
    </Component>
  )
}

