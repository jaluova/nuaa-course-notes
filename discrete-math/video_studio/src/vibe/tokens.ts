export type SurfaceName = 'paper' | 'lab';

export const FPS = 30;

export const CANVAS = {
  width: 1080,
  height: 1440,
  marginX: 76,
  safeTop: 110,
  safeBottom: 150,
} as const;

export const CONTENT_WIDTH = CANVAS.width - CANVAS.marginX * 2;

export const PAPER = {
  bg: '#F4F1EA',
  bgEdge: '#E6E0D3',
  card: '#FBF9F4',
  mat: '#EAE6DC',
  ink: '#171717',
  muted: '#4E4A43',
  soft: '#8A857B',
  // Ergonomic aliases for consistency with existing editorial components
  inkMid: '#4E4A43',
  inkSoft: '#8A857B',
  rule: 'rgba(23, 23, 23, 0.13)',
  ruleStrong: 'rgba(23, 23, 23, 0.26)',
  accent: '#D94429',
  accentSoft: 'rgba(217, 68, 41, 0.15)',
  accentWash: 'rgba(217, 68, 41, 0.08)',
  crossRed: '#B93A2B',
  amber: 'rgba(244, 226, 166, 0.65)',
  amberCell: '#F4E2A6',
  selectBlue: '#2A72E5',
  tooltipBg: '#191A1D',
  tooltipText: '#F5F2EB',
  tooltipMuted: '#A8A39B',
} as const;

export const LAB = {
  bg: '#0B0C0F',
  bgSurface: '#13151B',
  card: '#15171E',
  ink: '#F3EFE7',
  muted: '#A39E94',
  soft: '#635F58',
  // Ergonomic aliases
  inkMid: '#A39E94',
  inkSoft: '#635F58',
  rule: 'rgba(243, 239, 231, 0.12)',
  ruleStrong: 'rgba(243, 239, 231, 0.28)',
  accent: '#E54B30',
  accentGlow: 'rgba(229, 75, 48, 0.28)',
  gold: '#D7B36C',
  goldSoft: 'rgba(215, 179, 108, 0.20)',
} as const;

export const FONT_SERIF =
  '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';

export const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Helvetica Neue", sans-serif';

export const FONT_MONO =
  '"SF Mono", Menlo, Monaco, "JetBrains Mono", Consolas, monospace';
