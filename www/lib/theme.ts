type Theme = 'light' | 'dark'

interface ThemeColors {
  background: string
  text: string
  textMuted: string
  primary: string
  accent: string
  glow?: string;
  border?: string;
  hover?: string;
  header: {
    background: string
    text: string
    textMuted: string
  }
  card: {
    background: string
    border: string
    glow: string
    hover?: string;
  }
  section: {
    primary: string
    secondary: string
    accent: string
  }
  button: {
    primary: string;
    secondary: string;
  }
}

export const themes: Record<Theme, ThemeColors> = {
  light: {
    background: 'bg-white',
    text: 'text-neutral-900',
    textMuted: 'text-neutral-600',
    primary: 'text-emerald-700', // Darkened for better contrast
    accent: 'text-emerald-600',
    glow: 'shadow-[0_0_25px_rgba(16,185,129,0.2)]',
    border: 'border-neutral-200',
    hover: 'hover:bg-emerald-50',
    header: {
      background: 'bg-white/90',
      text: 'text-neutral-900',
      textMuted: 'text-neutral-600'
    },
    card: {
      background: 'bg-white',
      border: 'border-neutral-200',
      glow: 'shadow-[0_0_25px_rgba(167,243,208,0.2)]',
      hover: 'hover:bg-neutral-50'
    },
    section: {
      primary: 'from-emerald-50 via-white to-neutral-50',
      secondary: 'from-neutral-50 via-white to-neutral-100',
      accent: 'from-emerald-100 via-white to-neutral-50'
    },
    button: {
      primary: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      secondary: 'bg-neutral-200 hover:bg-neutral-300 text-neutral-900'
    }
  },
  dark: {
    background: 'bg-neutral-950',
    text: 'text-neutral-50', // Lightened for better contrast
    textMuted: 'text-neutral-400',
    primary: 'text-emerald-400',
    accent: 'text-emerald-300', // Lightened for better contrast
    glow: 'shadow-[0_0_25px_rgba(52,211,153,0.2)]',
    border: 'border-neutral-800',
    hover: 'hover:bg-neutral-800',
    header: {
      background: 'bg-neutral-950/90',
      text: 'text-neutral-50',
      textMuted: 'text-neutral-400'
    },
    card: {
      background: 'bg-neutral-900',
      border: 'border-neutral-800',
      glow: 'shadow-[0_0_25px_rgba(52,211,153,0.1)]',
      hover: 'hover:bg-neutral-800'
    },
    section: {
      primary: 'from-neutral-900 via-neutral-950 to-neutral-900',
      secondary: 'from-neutral-950 via-neutral-900 to-neutral-950',
      accent: 'from-emerald-950 via-neutral-950 to-neutral-900'
    },
    button: {
      primary: 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950',
      secondary: 'bg-neutral-800 hover:bg-neutral-700 text-neutral-50'
    }
  }
}

// Reusable clip paths for sections and cards
export const clipPaths = {
  wave: "polygon(0 0, 100% 0, 100% 85%, 75% 100%, 25% 85%, 0 100%)",
  diagonal: "polygon(0 0, 100% 0, 100% 85%, 0 100%)",
  curved: "polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%)",
  organic: "polygon(0 0, 100% 0, 100% 90%, 85% 100%, 65% 95%, 45% 100%, 25% 95%, 0 100%)",
  jagged: "polygon(0 0, 15% 5%, 30% 0, 45% 5%, 60% 0, 75% 5%, 90% 0, 100% 0, 100% 85%, 85% 90%, 65% 85%, 45% 90%, 25% 85%, 0 90%)"
}

// Organic shapes for cards
export const organicShapes = {
  blob1: "M 90.7 41.5 C 95 51.2 86.8 66.8 75.6 73.1 C 64.3 79.4 50 76.4 38.5 69.5 C 27.1 62.6 18.5 51.8 17.6 40.7 C 16.7 29.6 23.5 18.2 34.2 12.8 C 45 7.4 59.7 8 70.6 14.1 C 81.5 20.2 86.5 31.8 90.7 41.5 Z",
  blob2: "M 85.2 41.8 C 88.9 51.5 82.1 66.4 71.6 72.6 C 61.2 78.7 47.3 76.2 36.8 69.5 C 26.3 62.8 19.2 51.9 18.5 40.8 C 17.8 29.7 23.5 18.4 33.4 12.9 C 43.3 7.5 57.3 8 67.6 14 C 77.8 20 81.5 32.1 85.2 41.8 Z",
  blob3: "M 88.2 42.8 C 91.6 52.5 84.1 67.1 73.6 73.1 C 63 79.1 49.3 76.4 38.8 69.5 C 28.3 62.6 21.2 51.7 20.5 40.6 C 19.8 29.5 25.5 18.2 35.4 12.7 C 45.3 7.2 59.3 7.7 69.6 13.7 C 79.8 19.7 84.8 33.1 88.2 42.8 Z"
}

// Enhanced shadows
export const shadows = {
  subtle: "0 2px 15px rgba(0, 0, 0, 0.05)",
  medium: "0 4px 25px rgba(0, 0, 0, 0.1)",
  strong: "0 8px 35px rgba(0, 0, 0, 0.15)",
  glow: {
    emerald: "0 0 35px rgba(52, 211, 153, 0.2)",
    fuchsia: "0 0 35px rgba(232, 121, 249, 0.2)",
    amber: "0 0 35px rgba(251, 191, 36, 0.2)"
  }
}

// Border radiuses
export const radius = {
  sm: "0.375rem",
  md: "0.75rem",
  lg: "1.5rem",
  xl: "2rem",
  full: "9999px"
}

// Add contrast-safe color combinations
export const contrastSafeColors = {
  light: {
    success: 'text-emerald-700 bg-emerald-50',
    warning: 'text-amber-700 bg-amber-50',
    error: 'text-red-700 bg-red-50',
    info: 'text-blue-700 bg-blue-50'
  },
  dark: {
    success: 'text-emerald-300 bg-emerald-950',
    warning: 'text-amber-300 bg-amber-950',
    error: 'text-red-300 bg-red-950',
    info: 'text-blue-300 bg-blue-950'
  }
}

// Add accessible text sizes with proper line heights
export const accessibleText = {
  xs: 'text-xs leading-5',
  sm: 'text-sm leading-6',
  base: 'text-base leading-7',
  lg: 'text-lg leading-8',
  xl: 'text-xl leading-9',
  '2xl': 'text-2xl leading-10',
  '3xl': 'text-3xl leading-tight'
}

