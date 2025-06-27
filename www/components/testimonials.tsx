'use client'

import { motion } from 'framer-motion'
import { playfair } from '../controllers/lib/fonts'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Quote, Star, Calendar, User, Building, Shield } from 'lucide-react'
import { OrganicCard } from './ui/organic-card'
import { Component } from './ui/component'
import { VersionBadge } from './ui/version-badge'
import { GradientSection } from './ui/gradient-section'
import { ThemeAwareParticles } from './ui/theme-aware-particles'

const testimonials = [
{
  quote: "They truly understand the divine nature of our mission.",
  author: "Sarah Divine",
  role: "Spiritual Tech Lead",
  company: "Ethereal Solutions",
  rating: 5,
  date: "2024-01",
  verified: true,
  impact: "50% Growth"
},
{
  quote: "Transformed our vision into digital reality with unprecedented precision and care.",
  author: "Michael Light",
  role: "Innovation Director",
  company: "Celestial Systems",
  rating: 5,
  date: "2023-12",
  verified: true,
  impact: "3x ROI"
},
{
  quote: "Their work transcends ordinary boundaries and reaches new heights of excellence.",
  author: "Elena Grace",
  role: "Creative Director",
  company: "Divine Dynamics",
  rating: 5,
  date: "2023-11",
  verified: true,
  impact: "95% Success"
}
]

export function Testimonials() {
  const [current, setCurrent] = useState(0)

  const next = () => setCurrent((current + 1) % testimonials.length)
  const prev = () => setCurrent((current - 1 + testimonials.length) % testimonials.length)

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
      <GradientSection
        variant="secondary"
        dividerType="wave"
        className="py-32 relative"
      >
        <VersionBadge version="2.1.0" position="top-right" />
        
        <div className="container mx-auto px-4">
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
              Sacred Testimonials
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
              Divine Feedback
            </Component>
          </motion.div>

          <div className="max-w-5xl mx-auto relative">
            <motion.button
              onClick={prev}
              className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-8 z-10"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <OrganicCard
                variant="primary"
                className="p-3"
                hasHover={false}
              >
                <ChevronLeft className="w-6 h-6 text-emerald-400" />
              </OrganicCard>
            </motion.button>

            <motion.button
              onClick={next}
              className="absolute top-1/2 -translate-y-1/2 -right-4 md:-right-8 z-10"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <OrganicCard
                variant="primary"
                className="p-3"
                hasHover={false}
              >
                <ChevronRight className="w-6 h-6 text-emerald-400" />
              </OrganicCard>
            </motion.button>

            <div className="overflow-hidden">
              <motion.div
                animate={{ x: `${-current * 100}%` }}
                transition={{ type: "spring", damping: 30 }}
                className="flex"
              >
                {testimonials.map((testimonial, index) => (
                  <div
                    key={index}
                    className="w-full flex-shrink-0 px-4"
                  >
                    <OrganicCard
                      variant="primary"
                      className="p-8 md:p-12"
                      shape={index % 3 === 0 ? 'blob1' : index % 3 === 1 ? 'blob2' : 'blob3'}
                    >
                      <div className="flex items-start justify-between mb-8">
                        <Quote className="w-12 h-12 text-emerald-400" />
                        <div className="flex items-center gap-1">
                          {Array.from({ length: testimonial.rating }).map((_, i) => (
                            <Star 
                              key={i}
                              className="w-5 h-5 fill-emerald-400 text-emerald-400"
                            />
                          ))}
                        </div>
                      </div>

                      <Component
                        styles={{
                          text: {
                            light: 'text-neutral-800',
                            dark: 'text-white'
                          }
                        }}
                      >
                        <p className={`text-2xl md:text-3xl mb-8 ${playfair.className} leading-relaxed`}>
                          "{testimonial.quote}"
                        </p>
                      </Component>

                      <div className="grid md:grid-cols-2 gap-6 items-end">
                        <div className="space-y-4 font-mono">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-emerald-400" />
                            <Component
                              styles={{
                                text: {
                                  light: 'text-neutral-900',
                                  dark: 'text-white'
                                }
                              }}
                            >
                              <p className="font-bold">{testimonial.author}</p>
                            </Component>
                          </div>
                          <div className="flex items-center gap-2">
                            <Building className="w-4 h-4 text-emerald-400" />
                            <Component
                              styles={{
                                text: {
                                  light: 'text-neutral-600',
                                  dark: 'text-neutral-400'
                                }
                              }}
                            >
                              <p>{testimonial.role} @ {testimonial.company}</p>
                            </Component>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-emerald-400" />
                            <Component
                              styles={{
                                text: {
                                  light: 'text-neutral-500',
                                  dark: 'text-neutral-500'
                                }
                              }}
                            >
                              <p className="text-sm">{testimonial.date}</p>
                            </Component>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3">
                          <Component
                            styles={{
                              root: {
                                light: 'bg-emerald-50 text-emerald-600',
                                dark: 'bg-emerald-950 text-emerald-400'
                              }
                            }}
                            className="px-4 py-2 rounded-full text-sm font-mono"
                          >
                            {testimonial.impact}
                          </Component>
                          {testimonial.verified && (
                            <div className="flex items-center gap-2 text-xs font-mono">
                              <Shield className="w-4 h-4 text-emerald-400" />
                              <span className="text-emerald-400">Verified Client</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </OrganicCard>
                  </div>
                ))}
              </motion.div>
            </div>

            <div className="flex justify-center mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrent(index)}
                  className="mx-1"
                >
                  <Component
                    styles={{
                      root: {
                        light: `w-2 h-2 rounded-full transition-all ${
                          current === index ? 'bg-emerald-500 w-8' : 'bg-emerald-200'
                        }`,
                        dark: `w-2 h-2 rounded-full transition-all ${
                          current === index ? 'bg-emerald-400 w-8' : 'bg-emerald-800'
                        }`
                      }
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </GradientSection>
    </Component>
  )
}

