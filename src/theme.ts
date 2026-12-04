// Casa Club design tokens. Same palette and type as the website and the prototype.

export const color = {
  fog: '#ECEEE9', // app background
  paper: '#FFFFFF',
  paperSoft: '#F6F7F3',
  ink: '#16201B', // text, dark surfaces
  inkSoft: '#22302A',
  muted: '#5C675F',
  faint: '#B5BBB2',
  rule: '#C9CEC5',
  border: '#DDE1D8',
  band: '#E4E8DF',
  straw: '#9C8445', // accent
  gold: '#7A6631', // gold text on light
  goldLight: '#D9C68E', // gold on dark
  danger: '#8A3B32',
} as const;

export const font = {
  serifLight: 'Newsreader_300Light',
  serifItalic: 'Newsreader_300Light_Italic',
  serif: 'Newsreader_400Regular',
  sans: 'InstrumentSans_400Regular',
  sansMedium: 'InstrumentSans_500Medium',
  sansSemi: 'InstrumentSans_600SemiBold',
  mono: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
} as const;

export const radius = { button: 14, card: 18, discover: 24, pill: 999 } as const;

export const shadow = {
  soft: {
    shadowColor: '#16201B',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  lifted: {
    shadowColor: '#16201B',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
} as const;
