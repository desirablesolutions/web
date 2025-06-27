import { organicShapes, clipPaths } from './theme'

export const cardStyles = {
  base: `
    relative overflow-hidden rounded-2xl backdrop-blur-sm
    border border-white/10 transition-all duration-300
  `,
  variants: {
    primary: 'bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent',
    secondary: 'bg-gradient-to-br from-fuchsia-500/10 via-fuchsia-500/5 to-transparent',
    accent: 'bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent'
  },
  glow: {
    primary: 'shadow-[0_0_25px_rgba(52,211,153,0.1)]',
    secondary: 'shadow-[0_0_25px_rgba(232,121,249,0.1)]',
    accent: 'shadow-[0_0_25px_rgba(251,191,36,0.1)]'
  },
  hover: 'hover:scale-[1.02] hover:shadow-lg'
}

export const sectionStyles = {
  base: 'relative py-32',
  variants: {
    primary: 'bg-gradient-to-b from-emerald-500/10 via-transparent to-emerald-500/5',
    secondary: 'bg-gradient-to-b from-fuchsia-500/10 via-transparent to-fuchsia-500/5',
    accent: 'bg-gradient-to-b from-amber-500/10 via-transparent to-amber-500/5'
  }
}

export const getRandomShape = () => {
  const shapes = Object.keys(organicShapes)
  return shapes[Math.floor(Math.random() * shapes.length)] as keyof typeof organicShapes
}

export const getRandomDivider = () => {
  const dividers = Object.keys(clipPaths)
  return dividers[Math.floor(Math.random() * dividers.length)] as keyof typeof clipPaths
}

