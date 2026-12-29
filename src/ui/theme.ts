/** Colours sampled from the prototype. Replace them when the client sends brand files. */
export const colors = {
  background: '#FFFDF5',
  surface: '#FFFFFF',
  border: '#DDD9C8',
  text: '#1F2D31',
  textMuted: '#55656A',
  /** Headings and main elements. */
  primary: '#1B5C6B',
  onPrimary: '#FFFFFF',
  /** Main button. */
  action: '#A8502A',
  actionPressed: '#8A4022',
  onAction: '#FFFFFF',
  /** Progress and decoration only. Never text, and never behind white text: contrast is about 2:1. */
  accent: '#C8B353',
  track: '#ECE8D8',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { md: 12, pill: 999 } as const;

/** Smallest comfortable touch target, in points. */
export const TOUCH_TARGET = 44;

export const fonts = {
  display: 'PlayfairDisplay_600SemiBold',
  body: 'Lato_400Regular',
  bold: 'Lato_700Bold',
} as const;
