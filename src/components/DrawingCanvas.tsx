import React, { useRef, useEffect, useState } from 'react';
import { Stroke, Point, ToolType, SymmetryType, PaperStyle, ShapeType } from '../types';
import { BACKGROUNDS, BackgroundTheme } from '../constants';
import { renderStroke } from './renderStroke';

interface DrawingCanvasProps {
  activeTool: ToolType;
  activeColor: string;
  activeSize: number;
  activeOpacity: number;
  activeSymmetry: SymmetryType;
  activePaper: PaperStyle;
  activeBackground: BackgroundTheme;
  activeShape: ShapeType;
  strokes: Stroke[];
  onStrokesChange: (strokes: Stroke[]) => void;
  onUndoStackPush: (strokes: Stroke[]) => void;
  showGuides: boolean;
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  activeTool,
  activeColor,
  activeSize,
  activeOpacity,
  activeSymmetry,
  activePaper,
  activeBackground,
  activeShape,
  strokes,
  onStrokesChange,
  onUndoStackPush,
  showGuides
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Use ResizeObserver to dynamically adjust canvas bounds without visual distortion
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      setDimensions({ width: Math.max(100, width), height: Math.max(100, height) });
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const xCenter = dimensions.width / 2;
  const yCenter = dimensions.height / 2;

  // Set real canvas sizing on dimension changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      repaint();
    }
  }, [dimensions, dpr, strokes, currentPoints, activePaper, activeBackground, showGuides, activeSymmetry]);

  // Paint the grid background
  const drawBackground = (ctx: CanvasRenderingContext2D) => {
    const { width, height } = dimensions;
    ctx.fillStyle = activeBackground.bgColor;
    ctx.fillRect(0, 0, width, height);

    if (activePaper === 'blank') return;

    ctx.strokeStyle = activeBackground.gridColor;
    ctx.fillStyle = activeBackground.gridColor;
    ctx.lineWidth = 1;

    const spacing = 28;

    if (activePaper === 'grid') {
      ctx.beginPath();
      // vertical lines
      for (let x = spacing; x < width; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      // horizontal lines
      for (let y = spacing; y < height; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    } else if (activePaper === 'dots') {
      for (let x = spacing; x < width; x += spacing) {
        for (let y = spacing; y < height; y += spacing) {
          ctx.beginPath();
          ctx.arc(x, y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (activePaper === 'ruled') {
      ctx.beginPath();
      // horizontal lines
      for (let y = spacing * 2; y < height; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // vertical ledger line like a real notepad
      if (!activeBackground.isDark) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)'; // Classic notepad pinkish-red
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(70, 0);
        ctx.lineTo(70, height);
        ctx.stroke();
      }
    }
  };

  // Paint guidelines for Symmetry
  const drawSymmetryGuides = (ctx: CanvasRenderingContext2D) => {
    if (!showGuides || activeSymmetry === 'none') return;

    ctx.save();
    ctx.strokeStyle = activeBackground.isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);

    const { width, height } = dimensions;

    if (activeSymmetry === 'horizontal' || activeSymmetry === 'radial-4' || activeSymmetry === 'radial-8') {
      // Vertical symmetry fold line
      ctx.beginPath();
      ctx.moveTo(xCenter, 0);
      ctx.lineTo(xCenter, height);
      ctx.stroke();
    }

    if (activeSymmetry === 'vertical' || activeSymmetry === 'radial-4' || activeSymmetry === 'radial-8') {
      // Horizontal symmetry fold line
      ctx.beginPath();
      ctx.moveTo(0, yCenter);
      ctx.lineTo(width, yCenter);
      ctx.stroke();
    }

    if (activeSymmetry === 'radial-8') {
      // Diagonal lines for 8-way kaleidoscope symmetry
      ctx.beginPath();
      ctx.moveTo(xCenter - yCenter, 0);
      ctx.lineTo(xCenter + yCenter, height);
      ctx.moveTo(xCenter + yCenter, 0);
      ctx.lineTo(xCenter - yCenter, height);
      ctx.stroke();
    }

    // Center focal point
    ctx.setLineDash([]);
    ctx.fillStyle = activeBackground.isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(xCenter, yCenter, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // Clear canvas and draw all history strokes
  const repaint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Background Paper
    drawBackground(ctx);

    // Drawn history strokes
    strokes.forEach((stroke) => {
      renderStroke(ctx, stroke, xCenter, yCenter);
    });

    // Symmetry guidelines
    drawSymmetryGuides(ctx);

    // Active live stroke
    if (isDrawing && currentPoints.length > 0) {
      const liveStroke: Stroke = {
        id: 'live',
        points: currentPoints,
        color: activeColor,
        size: activeSize,
        opacity: activeOpacity,
        tool: activeTool,
        symmetry: activeSymmetry,
        shape: activeShape
      };
      renderStroke(ctx, liveStroke, xCenter, yCenter);
    }
  };

  // Helper coordinate relative to canvas bounds
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    return {
      x,
      y,
      // Record pointer pressure if available (Apple Pencil / tablets / mouse)
      pressure: typeof e.pressure === 'number' ? e.pressure : undefined
    };
  };

  // Pointer event handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Capture standard pointer
    canvas.setPointerCapture(e.pointerId);

    // Save history for undo right before we lock down our new stroke
    onUndoStackPush([...strokes]);

    const coords = getCanvasCoords(e);
    setIsDrawing(true);
    setCurrentPoints([coords]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();

    const coords = getCanvasCoords(e);
    
    if (activeShape !== 'freehand') {
      // For circle and rectangle, we only keep the start point and the current point.
      if (currentPoints.length > 0) {
        setCurrentPoints([currentPoints[0], coords]);
      }
      return;
    }

    // Simple deduplication - only add if coordinates changed significantly or are first
    if (currentPoints.length > 0) {
      const last = currentPoints[currentPoints.length - 1];
      const dist = Math.hypot(coords.x - last.x, coords.y - last.y);
      if (dist < 0.8) return; // Ignore micro-shakes for clean vector lines
    }

    setCurrentPoints((prev) => [...prev, coords]);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.releasePointerCapture(e.pointerId);
    }

    setIsDrawing(false);

    // Filter out extremely short mouse clicks with no real lines and map to perfect single click marks
    const finalizedPoints = currentPoints.filter((p) => p !== undefined);
    if (finalizedPoints.length > 0) {
      const newStroke: Stroke = {
        id: Math.random().toString(36).substring(2, 9),
        points: finalizedPoints,
        color: activeColor,
        size: activeSize,
        opacity: activeOpacity,
        tool: activeTool,
        symmetry: activeSymmetry,
        shape: activeShape
      };
      onStrokesChange([...strokes, newStroke]);
    }

    setCurrentPoints([]);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDrawing(false);
    setCurrentPoints([]);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none cursor-crosshair rounded-2xl md:rounded-3xl shadow-xl border border-gray-200/50 dark:border-zinc-800/50"
      id="canvas-stage"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className="block touch-none select-none outline-none relative z-10"
        id="sketch-canvas"
      />
    </div>
  );
};
