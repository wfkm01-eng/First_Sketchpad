export interface Point {
  x: number;
  y: number;
  pressure?: number;
}

export type ToolType = 'pen' | 'highlighter' | 'neon' | 'spray' | 'rainbow' | 'calligraphy' | 'eraser';

export type SymmetryType = 'none' | 'horizontal' | 'vertical' | 'radial-4' | 'radial-8';

export type PaperStyle = 'blank' | 'grid' | 'dots' | 'ruled';

export type ShapeType = 'freehand' | 'circle' | 'rectangle';

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  size: number;
  opacity: number;
  tool: ToolType;
  symmetry: SymmetryType;
  shape?: ShapeType;
}

export interface ColorPreset {
  hex: string;
  name: string;
}

export interface ColorPalette {
  name: string;
  colors: ColorPreset[];
}
