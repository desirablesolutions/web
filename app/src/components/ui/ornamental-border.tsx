'use client'

import { motion } from 'framer-motion'

export function OrnamentalBorder() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Corners */}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute w-12 h-12 border-2 border-lime-400/30"
          style={{
            top: i < 2 ? '-1px' : 'auto',
            bottom: i >= 2 ? '-1px' : 'auto',
            left: i % 2 === 0 ? '-1px' : 'auto',
            right: i % 2 === 1 ? '-1px' : 'auto',
            borderTopWidth: i < 2 ? '2px' : '0',
            borderBottomWidth: i >= 2 ? '2px' : '0',
            borderLeftWidth: i % 2 === 0 ? '2px' : '0',
            borderRightWidth: i % 2 === 1 ? '2px' : '0',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
        />
      ))}
      
      {/* Center lines */}
      <motion.div
        className="absolute inset-x-0 h-px top-0 bg-gradient-to-r from-transparent via-lime-400/20 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.8 }}
      />
      <motion.div
        className="absolute inset-x-0 h-px bottom-0 bg-gradient-to-r from-transparent via-lime-400/20 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.8 }}
      />
    </div>
  )
}

