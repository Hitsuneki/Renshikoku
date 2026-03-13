/**
 * Neural Quiz — Design Tokens (Extended with Dark Mode + Teal)
 * Base 7-Color Palette preserved + status colors + teal accent
 * Typography: Orbitron (headers) | Roboto Mono (body)
 * Layout:     24px grid | 2px borders | 0 radius
 */

import { Platform } from 'react-native';

// ─── Theme Mode ───────────────────────────────────────────────────────────────
export type ThemeMode = 'light' | 'dark';

// ─── Theme Color Set ─────────────────────────────────────────────────────────
export interface ThemeColorSet {
  background: string;
  panel: string;
  panelDark: string;
  border: string;
  borderMuted: string;
  accent: string;
  text: string;
  textMuted: string;
  textOnDark: string;
  success: string;
  warning: string;
  danger: string;
  scanLine: string;
  // Legacy neural aliases
  bluePrimary: string;
  blueSecondary: string;
  mainBg: string;
  lightBox: string;
  darkBox: string;
  mediumBox: string;
  textBlack: string;
  lightText: string;
}

export const lightColors: ThemeColorSet = {
  background:   '#E8E8E8',
  panel:        '#D9D9D9',
  panelDark:    '#363636',
  border:       '#0F88E1',
  borderMuted:  '#c0c0c0',
  accent:       '#14b8a6',
  text:         '#000000',
  textMuted:    '#707070',
  textOnDark:   '#E8E8E8',
  success:      '#22c55e',
  warning:      '#f59e0b',
  danger:       '#ef4444',
  scanLine:     '#14b8a6',
  // Legacy
  bluePrimary:  '#0F88E1',
  blueSecondary:'#509AD2',
  mainBg:       '#E8E8E8',
  lightBox:     '#D9D9D9',
  darkBox:      '#363636',
  mediumBox:    '#707070',
  textBlack:    '#000000',
  lightText:    '#E8E8E8',
};

export const darkColors: ThemeColorSet = {
  background:   '#0a0a0a',
  panel:        '#1a1a1a',
  panelDark:    '#111111',
  border:       '#14f2c1',
  borderMuted:  '#333333',
  accent:       '#14f2c1',
  text:         '#e5e5e5',
  textMuted:    '#a0a0a0',
  textOnDark:   '#e5e5e5',
  success:      '#22c55e',
  warning:      '#f59e0b',
  danger:       '#ef4444',
  scanLine:     '#14f2c1',
  // Legacy aliases (remapped for dark)
  bluePrimary:  '#14f2c1',
  blueSecondary:'#0F88E1',
  mainBg:       '#0a0a0a',
  lightBox:     '#1a1a1a',
  darkBox:      '#111111',
  mediumBox:    '#a0a0a0',
  textBlack:    '#e5e5e5',
  lightText:    '#e5e5e5',
};

// ─── Legacy NeuralColors (light mode — backward compat) ──────────────────────
export const NeuralColors = {
  mainBg:        '#E8E8E8',
  darkBox:       '#363636',
  mediumBox:     '#707070',
  lightBox:      '#D9D9D9',
  bluePrimary:   '#0F88E1',
  blueSecondary: '#509AD2',
  textBlack:     '#000000',
  black:         '#E8E8E8',
  surface:       '#D9D9D9',
  grid:          '#707070',
  border:        '#0F88E1',
  cyan:          '#0F88E1',
  cyanDim:       '#509AD2',
  white:         '#000000',
  lightText:     '#E8E8E8',
  muted:         '#707070',
  dim:           '#363636',
  danger:        '#363636',
  warning:       '#509AD2',
  success:       '#0F88E1',
  accent:        '#14b8a6',
} as const;

// ─── Legacy Colors (nav theme) ───────────────────────────────────────────────
export const Colors = {
  light: {
    text:            NeuralColors.textBlack,
    background:      NeuralColors.mainBg,
    tint:            NeuralColors.bluePrimary,
    icon:            NeuralColors.mediumBox,
    tabIconDefault:  NeuralColors.mediumBox,
    tabIconSelected: NeuralColors.bluePrimary,
  },
  dark: {
    text:            '#e5e5e5',
    background:      '#0a0a0a',
    tint:            '#14f2c1',
    icon:            '#a0a0a0',
    tabIconDefault:  '#a0a0a0',
    tabIconSelected: '#14f2c1',
  },
};

// ─── Typography ──────────────────────────────────────────────────────────────
const platformFallbacks = Platform.select({
  ios:     { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded' },
  default: { sans: 'normal',    serif: 'serif',    rounded: 'normal'     },
  web: {
    sans:    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif:   "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
  },
});

export const Fonts = {
  heading:    'Orbitron_900Black',
  subheading: 'Orbitron_700Bold',
  mono:       'RobotoMono_400Regular',
  monoBold:   'RobotoMono_700Bold',
  sans:    platformFallbacks?.sans    ?? 'normal',
  serif:   platformFallbacks?.serif   ?? 'serif',
  rounded: platformFallbacks?.rounded ?? 'normal',
};

// ─── Font Sizes ──────────────────────────────────────────────────────────────
export const FontSize = {
  xs:   10,
  sm:   12,
  md:   14,
  base: 16,
  lg:   20,
  xl:   32,
  xxl:  40,
  hero: 48,
} as const;

// ─── Spacing (24px grid) ─────────────────────────────────────────────────────
export const Spacing = {
  xs:  4,
  sm:  8,
  md:  24,
  lg:  24,
  xl:  48,
  xxl: 72,
} as const;

// ─── Border ───────────────────────────────────────────────────────────────────
export const Border = {
  thin:   1,
  normal: 2,
  thick:  2,
  radius: 0,
} as const;
