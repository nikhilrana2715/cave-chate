// ============================================================
// MRS Chat — Design System & Theme Tokens (Aqua Dual-Mode Proxy)
// ============================================================

import { useThemeStore } from '@/stores/themeStore';

// ---- Dark Mode Colors (Default) ----
const darkColors = {
  background: {
    primary: '#0a0a1a',
    secondary: '#1a0a2e',
    tertiary: '#16213e',
    gradient: ['#0a0a1a', '#1a0a2e', '#16213e'] as const,
  },
  glass: {
    background: 'rgba(255, 255, 255, 0.06)',
    backgroundLight: 'rgba(255, 255, 255, 0.10)',
    backgroundHover: 'rgba(255, 255, 255, 0.14)',
    backgroundActive: 'rgba(255, 255, 255, 0.18)',
    border: 'rgba(255, 255, 255, 0.12)',
    borderLight: 'rgba(255, 255, 255, 0.22)',
    borderFocus: 'rgba(124, 58, 237, 0.5)',
  },
  accent: {
    primary: '#7c3aed',
    primaryLight: '#a78bfa',
    secondary: '#06b6d4',
    secondaryLight: '#22d3ee',
    tertiary: '#2dd4bf',
    gradient: ['#7c3aed', '#06b6d4'] as const,
    gradientWarm: ['#7c3aed', '#ec4899'] as const,
  },
  bubble: {
    sent: 'rgba(124, 58, 237, 0.25)',
    sentBorder: 'rgba(124, 58, 237, 0.35)',
    received: 'rgba(255, 255, 255, 0.06)',
    receivedBorder: 'rgba(255, 255, 255, 0.12)',
  },
  text: {
    primary: '#f8fafc',
    secondary: 'rgba(248, 250, 252, 0.70)',
    muted: 'rgba(248, 250, 252, 0.40)',
    inverse: '#0a0a1a',
    accent: '#a78bfa',
  },
  success: '#22c55e',
  successLight: 'rgba(34, 197, 94, 0.15)',
  error: '#ef4444',
  errorLight: 'rgba(239, 68, 68, 0.15)',
  warning: '#f59e0b',
  warningLight: 'rgba(245, 158, 11, 0.15)',
  info: '#3b82f6',
  infoLight: 'rgba(59, 130, 246, 0.15)',
  online: '#22c55e',
  offline: 'rgba(248, 250, 252, 0.30)',
  orbs: {
    purple: 'rgba(124, 58, 237, 0.35)',
    cyan: 'rgba(6, 182, 212, 0.30)',
    pink: 'rgba(236, 72, 153, 0.25)',
    teal: 'rgba(45, 212, 191, 0.20)',
  },
};

// ---- Aqua Light Mode Colors ----
const lightColors = {
  background: {
    primary: '#f0f9ff', // Soft Aqua/Blue sky tint background
    secondary: '#e0f2fe', // Soft aqua surfaces
    tertiary: '#bae6fd',
    gradient: ['#f0f9ff', '#e0f2fe', '#bae6fd'] as const,
  },
  glass: {
    background: 'rgba(8, 145, 178, 0.04)', // Aqua tinted glass
    backgroundLight: 'rgba(8, 145, 178, 0.08)',
    backgroundHover: 'rgba(8, 145, 178, 0.12)',
    backgroundActive: 'rgba(8, 145, 178, 0.16)',
    border: 'rgba(8, 145, 178, 0.15)',
    borderLight: 'rgba(8, 145, 178, 0.25)',
    borderFocus: 'rgba(8, 145, 178, 0.5)',
  },
  accent: {
    primary: '#0891b2', // Premium Aqua/Cyan primary
    primaryLight: '#0369a1', // Readable dark aqua
    secondary: '#0ea5e9',
    secondaryLight: '#0284c7',
    tertiary: '#0f766e',
    gradient: ['#0891b2', '#0ea5e9'] as const,
    gradientWarm: ['#0891b2', '#14b8a6'] as const,
  },
  bubble: {
    sent: 'rgba(8, 145, 178, 0.85)', // Solid Aqua bubble for sent messages
    sentBorder: 'rgba(8, 145, 178, 0.95)',
    received: 'rgba(0, 0, 0, 0.06)',
    receivedBorder: 'rgba(0, 0, 0, 0.10)',
  },
  text: {
    primary: '#0f172a', // Dark slate text for high contrast on light backgrounds
    secondary: 'rgba(15, 23, 42, 0.70)',
    muted: 'rgba(15, 23, 42, 0.48)',
    inverse: '#f0f9ff',
    accent: '#0891b2',
  },
  success: '#16a34a',
  successLight: 'rgba(22, 163, 74, 0.12)',
  error: '#dc2626',
  errorLight: 'rgba(220, 38, 38, 0.10)',
  warning: '#d97706',
  warningLight: 'rgba(217, 119, 6, 0.10)',
  info: '#2563eb',
  infoLight: 'rgba(37, 99, 235, 0.10)',
  online: '#16a34a',
  offline: 'rgba(15, 23, 42, 0.35)',
  orbs: {
    purple: 'rgba(8, 145, 178, 0.15)', // Aqua orbs
    cyan: 'rgba(14, 165, 233, 0.12)',
    pink: 'rgba(20, 184, 166, 0.10)',
    teal: 'rgba(13, 148, 136, 0.08)',
  },
};

// Recursive Proxy to dynamically switch values at runtime based on active theme state
function createThemeProxy<T extends object>(darkVal: T, lightVal: T): T {
  return new Proxy(darkVal, {
    get(target, prop, receiver) {
      const mode = useThemeStore.getState().themeMode;
      const activeObj = mode === 'dark' ? darkVal : lightVal;
      const val = Reflect.get(activeObj, prop, receiver);
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        const darkNested = Reflect.get(darkVal, prop);
        const lightNested = Reflect.get(lightVal, prop);
        return createThemeProxy(darkNested, lightNested);
      }
      return val;
    },
  });
}

// Proxied colors object
const proxiedColors = createThemeProxy(darkColors, lightColors);

export const theme = {
  colors: proxiedColors,

  // ---- Typography ----
  typography: {
    fontFamily: {
      regular: 'Inter_400Regular',
      medium: 'Inter_500Medium',
      semiBold: 'Inter_600SemiBold',
      bold: 'Inter_700Bold',
      regularFallback: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
    sizes: {
      xs: 11,
      sm: 13,
      base: 15,
      md: 17,
      lg: 20,
      xl: 24,
      '2xl': 30,
      '3xl': 36,
      '4xl': 48,
    },
    lineHeights: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
    letterSpacing: {
      tight: -0.5,
      normal: 0,
      wide: 0.5,
      wider: 1,
    },
  },

  // ---- Spacing ----
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 64,
  },

  // ---- Border Radius ----
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
  },

  // ---- Shadows ----
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 8,
    },
    glow: {
      shadowColor: '#0891b2', // Glow cyan/aqua
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 20,
      elevation: 10,
    },
    glowCyan: {
      shadowColor: '#0ea5e9',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 8,
    },
  },

  // ---- Glass Effect Properties ----
  glass: {
    blur: {
      light: 10,
      medium: 20,
      heavy: 40,
    },
    opacity: {
      light: 0.06,
      medium: 0.10,
      heavy: 0.18,
    },
  },

  // ---- Animation Durations ----
  animation: {
    fast: 150,
    normal: 300,
    slow: 500,
    verySlow: 800,
  },
} as const;

export const colors = proxiedColors;
export const { typography, spacing, borderRadius, shadows } = theme;

export type Theme = typeof theme;
