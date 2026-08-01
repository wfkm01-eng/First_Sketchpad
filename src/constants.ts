import { ColorPalette } from './types';

export const PALETTES: ColorPalette[] = [
  {
    name: 'Natural Tones',
    colors: [
      { hex: '#4a453e', name: 'Deep Clay' },
      { hex: '#88967b', name: 'Sage Olive' },
      { hex: '#c67b5c', name: 'Terracotta' },
      { hex: '#d4a356', name: 'Warm Amber' },
      { hex: '#5a6a72', name: 'Slate Lagoon' },
      { hex: '#9e86a0', name: 'Muted Lavender' },
      { hex: '#7a8b99', name: 'Steel Blue' },
      { hex: '#e8e2d6', name: 'Warm Sand' }
    ]
  },
  {
    name: 'Classics',
    colors: [
      { hex: '#1e293b', name: 'Charcoal' },
      { hex: '#ef4444', name: 'Ruby' },
      { hex: '#3b82f6', name: 'Sapphire' },
      { hex: '#10b981', name: 'Emerald' },
      { hex: '#f59e0b', name: 'Amber' },
      { hex: '#8b5cf6', name: 'Amethyst' },
      { hex: '#ec4899', name: 'Rose' },
      { hex: '#ffffff', name: 'Paper' }
    ]
  },
  {
    name: 'Cyber Neon',
    colors: [
      { hex: '#ff007f', name: 'Mega Pink' },
      { hex: '#00ffff', name: 'Neon Coral' },
      { hex: '#39ff14', name: 'Giga Lime' },
      { hex: '#ffff00', name: 'Volt Yellow' },
      { hex: '#ff7300', name: 'Sun Flare' },
      { hex: '#9d00ff', name: 'Cyber Violet' },
      { hex: '#0026ff', name: 'Laser Blue' }
    ]
  },
  {
    name: 'Earth & Clay',
    colors: [
      { hex: '#c2410c', name: 'Terracotta' },
      { hex: '#4d7c0f', name: 'Sage Olive' },
      { hex: '#d97706', name: 'Warm Ochre' },
      { hex: '#1e3a8a', name: 'Deep Navy' },
      { hex: '#78350f', name: 'Burnt Sienna' },
      { hex: '#065f46', name: 'Forest Moss' },
      { hex: '#fef3c7', name: 'Soft Cream' }
    ]
  },
  {
    name: 'Retro Sunsets',
    colors: [
      { hex: '#f43f5e', name: 'Sunset Rose' },
      { hex: '#fb923c', name: 'Peach Sunset' },
      { hex: '#facc15', name: 'Vintage Gold' },
      { hex: '#0d9488', name: 'Teal Lagoon' },
      { hex: '#475569', name: 'Slate Gray' },
      { hex: '#be123c', name: 'Crimson Wine' }
    ]
  }
];

export interface BackgroundTheme {
  id: string;
  name: string;
  bgColor: string;
  gridColor: string;
  isDark: boolean;
  label: string;
}

export const BACKGROUNDS: BackgroundTheme[] = [
  { id: 'natural-alabaster', name: 'Alabaster', bgColor: '#fdfbf7', gridColor: '#e8e2d6', isDark: false, label: 'Natural Alabaster' },
  { id: 'pure-white', name: 'White', bgColor: '#ffffff', gridColor: '#e5e7eb', isDark: false, label: 'Pure White' },
  { id: 'biscuit', name: 'Cream', bgColor: '#faf7f2', gridColor: '#e6ded4', isDark: false, label: 'Warm Cream' },
  { id: 'notepad', name: 'Notepad', bgColor: '#fdfce6', gridColor: '#e3dfb5', isDark: false, label: 'Notepad Yellow' },
  { id: 'slate-theme', name: 'Slate', bgColor: '#1e293b', gridColor: '#334155', isDark: true, label: 'Chalk Slate' },
  { id: 'pure-black', name: 'Midnight', bgColor: '#09090b', gridColor: '#27272a', isDark: true, label: 'Dark Midnight' }
];

export const BRUSH_SIZES = [
  { value: 2, label: 'Extra Fine' },
  { value: 5, label: 'Fine Pen' },
  { value: 12, label: 'Medium Marker' },
  { value: 24, label: 'Broad Brush' },
  { value: 48, label: 'Jumbo Splat' }
];
