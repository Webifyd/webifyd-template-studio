export const tokens = {
  color: {
    orange: '#F4622A',
    cyan: '#00C8F0',
    deepOrange: '#E8391D',
    deepCyan: '#00A8CC',
    lightOrange: '#FF8C5A',
    grey: '#4A5568',
    black: '#0A0A0A',
    white: '#F7F7F7',
  },
  font: {
    display: '"Bricolage Grotesque", sans-serif',
    mono: '"Space Mono", "Courier New", monospace',
    serif: '"Instrument Serif", Georgia, serif',
  },
  border: {
    default: '3px solid #0A0A0A',
    thick: '5px solid #0A0A0A',
    radius: 0,
  },
  shadow: {
    sm: '5px 5px 0px #0A0A0A',
    lg: '8px 8px 0px #0A0A0A',
    xl: '12px 12px 0px #0A0A0A',
  },
  space: { 1: 8, 2: 16, 3: 24, 4: 32, 6: 48, 8: 64, 10: 80 },
  motion: { ui: 200, deco: 1200, ease: 'ease-in-out' },
} as const;

export type Tokens = typeof tokens;
