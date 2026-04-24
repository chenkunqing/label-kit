import type { TagChipStyle } from './types.js';

interface TagColorPreset {
  light: string;
  dark: string;
  name: string;
  text: string;
  backgroundAlpha?: number;
  borderAlpha?: number;
}

export const DEFAULT_TAG_TEXT_COLOR = '#202124';

export const TAG_COLOR_PRESETS: Record<string, TagColorPreset> = {
  default: {
    light: '#FFFFFF',
    dark: '#202124',
    name: 'Default',
    text: DEFAULT_TAG_TEXT_COLOR,
  },
  blue: {
    light: '#2c93fd',
    dark: '#2c93fd',
    name: 'Blue',
    text: '#145f96',
  },
  green: {
    light: '#02ca7c',
    dark: '#02ca7c',
    name: 'Green',
    text: '#1a684d',
  },
  orange: {
    light: '#fe773f',
    dark: '#fe773f',
    name: 'Orange',
    text: '#a55b2d',
  },
  red: {
    light: '#ff7274',
    dark: '#ff7274',
    name: 'Red',
    text: '#ab5460',
  },
  yellow: {
    light: '#ffc000',
    dark: '#ffc000',
    name: 'Yellow',
    text: '#816000',
    backgroundAlpha: 0.17,
    borderAlpha: 0.28,
  },
  sky: {
    light: '#4bceff',
    dark: '#4bceff',
    name: 'Sky',
    text: '#136f98',
  },
  cyan: {
    light: '#0ae0bf',
    dark: '#0ae0bf',
    name: 'Cyan',
    text: '#136f63',
  },
  pink: {
    light: '#ff6f9c',
    dark: '#ff6f9c',
    name: 'Pink',
    text: '#a84f72',
  },
  purple: {
    light: '#be76f9',
    dark: '#be76f9',
    name: 'Purple',
    text: '#7750a8',
  },
};

export const TAG_COLOR_KEYS = Object.keys(TAG_COLOR_PRESETS);

export function getTagColorValue(colorKey: string, isDark: boolean): string {
  const preset = TAG_COLOR_PRESETS[colorKey] || TAG_COLOR_PRESETS.default;
  return isDark ? preset.dark : preset.light;
}

function hexToRgba(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '').trim();
  if (!/^[\da-fA-F]{6}$/.test(normalized)) {
    return `rgba(32, 33, 36, ${alpha})`;
  }

  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getTagChipStyle(colorKey: string): TagChipStyle | undefined {
  const preset = TAG_COLOR_PRESETS[colorKey];
  if (!preset || colorKey === 'default') return undefined;

  const backgroundAlpha = preset.backgroundAlpha ?? 0.14;
  const borderAlpha = preset.borderAlpha ?? 0.22;

  return {
    backgroundColor: hexToRgba(preset.light, backgroundAlpha),
    color: preset.text,
    borderColor: hexToRgba(preset.light, borderAlpha),
  };
}
