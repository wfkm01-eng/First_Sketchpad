import React, { useState } from 'react';
import {
  Pen,
  Highlighter,
  Sparkles,
  Wind,
  Smile,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Copy,
  Eye,
  EyeOff,
  Grid,
  FileText,
  MousePointerClick,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Image,
  Paintbrush,
  Maximize2,
  Info,
  Layers,
  Palette,
  Compass,
  FileCode,
  Check,
  Circle,
  Square
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ToolType, SymmetryType, PaperStyle, ShapeType } from '../types';
import { PALETTES, BACKGROUNDS, BRUSH_SIZES, BackgroundTheme } from '../constants';

interface ToolbarProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  activeColor: string;
  setActiveColor: (color: string) => void;
  activeSize: number;
  setActiveSize: (size: number) => void;
  activeOpacity: number;
  setActiveOpacity: (opacity: number) => void;
  activeSymmetry: SymmetryType;
  setActiveSymmetry: (sym: SymmetryType) => void;
  activePaper: PaperStyle;
  setActivePaper: (paper: PaperStyle) => void;
  activeBackground: BackgroundTheme;
  setActiveBackground: (bg: BackgroundTheme) => void;
  activeShape: ShapeType;
  setActiveShape: (shape: ShapeType) => void;
  showGuides: boolean;
  setShowGuides: (show: boolean) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onClear: () => void;
  onExportPNG: () => void;
  onExportSVG: () => void;
  onCopyImage: () => void;
  strokesCount: number;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  activeTool,
  setActiveTool,
  activeColor,
  setActiveColor,
  activeSize,
  setActiveSize,
  activeOpacity,
  setActiveOpacity,
  activeSymmetry,
  setActiveSymmetry,
  activePaper,
  setActivePaper,
  activeBackground,
  setActiveBackground,
  activeShape,
  setActiveShape,
  showGuides,
  setShowGuides,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onClear,
  onExportPNG,
  onExportSVG,
  onCopyImage,
  strokesCount
}) => {
  const [activePaletteIndex, setActivePaletteIndex] = useState(0);
  const [isSlidersExpanded, setIsSlidersExpanded] = useState(true);
  const [isPaperExpanded, setIsPaperExpanded] = useState(false);
  const [isSymmetryExpanded, setIsSymmetryExpanded] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const selectedPalette = PALETTES[activePaletteIndex];

  const tools: { id: ToolType; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'pen', label: 'Pen', icon: <Pen className="w-4 h-4" />, desc: 'Smooth, natural ink stream' },
    { id: 'highlighter', label: 'Marker', icon: <Highlighter className="w-4 h-4" />, desc: 'Chubby multiply semi-transparent highlighter' },
    { id: 'neon', label: 'Neon Glow', icon: <Sparkles className="w-4 h-4" />, desc: 'Luminescent laser core with outer glow' },
    { id: 'spray', label: 'Spray Paint', icon: <Wind className="w-4 h-4" />, desc: 'Deterministic micro-droplet airbrush' },
    { id: 'rainbow', label: 'Rainbow', icon: <Smile className="w-4 h-4" />, desc: 'Hues shift dynamically with stroke flow' },
    { id: 'calligraphy', label: 'Chisel Hand', icon: <Paintbrush className="w-4 h-4" />, desc: 'Angled chisel-tip script calligraphy' },
    { id: 'eraser', label: 'Eraser', icon: <Eraser className="w-4 h-4" />, desc: 'Renders complete physical vector deletion' }
  ];

  return (
    <div
      className="md:w-80 w-full flex flex-col gap-4 bg-[#fdfbf7]/90 dark:bg-[#1a1715]/95 backdrop-blur-xl border border-[#e8e2d6] dark:border-[#3d342c] shadow-xl p-4 md:p-5 rounded-[32px]"
      id="floating-toolbar"
    >
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-[#e8e2d6] dark:border-[#3d342c] pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[#88967b] rounded-xl text-white shadow-sm">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-serif font-bold text-[#4a453e] dark:text-[#fdfbf7] leading-none">SketchPad</h1>
            <span className="text-[10px] font-mono text-[#8a8275] dark:text-[#a09789]">v1.1 • Natural Studio</span>
          </div>
        </div>
        <button
          onClick={() => setShowInfoModal(true)}
          className="p-1 px-2.5 rounded-lg text-xs bg-[#f5f0e6] hover:bg-[#ebdcc5] dark:bg-[#2c2621]/80 dark:hover:bg-[#2c2621] text-[#4a453e] dark:text-[#ebdcc5] border border-[#e8e2d6] dark:border-[#524438] flex items-center gap-1 transition"
          title="SketchPad Guide"
        >
          <Info className="w-3.5 h-3.5" /> Guide
        </button>
      </div>

      {/* Primary Tools Matrix */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-bold tracking-wider text-[#8a8275] dark:text-[#a09789] uppercase font-sans">Brush Tool</label>
        <div className="grid grid-cols-2 gap-1.5" id="tool-picker">
          {tools.map((t) => {
            const isSelected = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTool(t.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all ${
                  isSelected
                    ? 'bg-[#88967b] text-white border-[#88967b] shadow-sm'
                    : 'bg-[#f5f0e6]/45 hover:bg-[#ebdcc5]/60 dark:bg-[#2c2621]/40 dark:hover:bg-[#2a2420] border-[#e8e2d6]/60 dark:border-[#3d342c] text-[#4a453e] dark:text-[#c5beb3]'
                }`}
                title={t.desc}
              >
                <div className={`${isSelected ? 'text-white' : 'text-[#88967b] dark:text-[#a2b095]'}`}>
                  {t.icon}
                </div>
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shape Tool Selector */}
      <div className="flex flex-col gap-1.5 border-t border-[#e8e2d6]/40 dark:border-[#3d342c]/40 pt-3">
        <label className="text-[10px] font-bold tracking-wider text-[#8a8275] dark:text-[#a09789] uppercase font-sans">Drawing Mode (Shapes)</label>
        <div className="grid grid-cols-3 gap-1.5" id="shape-picker">
          {[
            { id: 'freehand', label: 'Freehand', icon: <Pen className="w-3.5 h-3.5" /> },
            { id: 'circle', label: 'Circle', icon: <Circle className="w-3.5 h-3.5" /> },
            { id: 'rectangle', label: 'Rectangle', icon: <Square className="w-3.5 h-3.5" /> }
          ].map((sh) => {
            const isSelected = activeShape === sh.id;
            return (
              <button
                key={sh.id}
                onClick={() => setActiveShape(sh.id as ShapeType)}
                className={`flex flex-col items-center justify-center gap-1.5 py-2 px-1 rounded-xl text-[10px] font-semibold border transition-all ${
                  isSelected
                    ? 'bg-[#88967b] text-white border-[#88967b] shadow-sm'
                    : 'bg-[#f5f0e6]/45 hover:bg-[#ebdcc5]/60 dark:bg-[#2c2621]/40 dark:hover:bg-[#2a2420] border-[#e8e2d6]/60 dark:border-[#3d342c] text-[#4a453e] dark:text-[#c5beb3]'
                }`}
              >
                <div className={`${isSelected ? 'text-white' : 'text-[#88967b] dark:text-[#a2b095]'}`}>
                  {sh.icon}
                </div>
                <span>{sh.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Intelligent Color Selector */}
      {activeTool !== 'eraser' && activeTool !== 'rainbow' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold tracking-wider text-[#8a8275] dark:text-[#a09789] uppercase font-sans">Color Palette</label>
            <select
              value={activePaletteIndex}
              onChange={(e) => setActivePaletteIndex(Number(e.target.value))}
              className="text-xs font-semibold bg-transparent border-none text-[#88967b] dark:text-[#a2b095] outline-none cursor-pointer pr-1"
            >
              {PALETTES.map((p, i) => (
                <option key={p.name} value={i} className="bg-[#fdfbf7] dark:bg-[#1a1715] text-[#4a453e] dark:text-[#fdfbf7]">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Swatches + Custom Color Spec */}
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedPalette.colors.map((c) => {
              const isActive = activeColor.toLowerCase() === c.hex.toLowerCase();
              return (
                <button
                  key={c.hex}
                  onClick={() => setActiveColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`relative w-8 h-8 rounded-full border shadow-sm transition-transform active:scale-95 ${
                    isActive
                      ? 'border-[#88967b] scale-110 z-10 Ring-2 Ring-[#88967b]/40'
                      : 'border-white dark:border-[#3d342c]'
                  }`}
                  title={c.name}
                >
                  {isActive && (
                    <motion.div
                      layoutId="color-check"
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Check className={`w-3.5 h-3.5 ${c.hex === '#ffffff' ? 'text-gray-900' : 'text-white'}`} style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.45))' }} />
                    </motion.div>
                  )}
                </button>
              );
            })}

            {/* Comprehensive color picker */}
            <div className="relative group">
              <input
                type="color"
                value={activeColor}
                onChange={(e) => setActiveColor(e.target.value)}
                className="w-8 h-8 rounded-full border border-[#e8e2d6] dark:border-[#524438] bg-transparent cursor-pointer p-0 overflow-hidden box-border"
                title="Custom Color"
              />
            </div>
          </div>
        </div>
      )}

      {/* Adjusters collapsible section */}
      <div className="border-t border-[#e8e2d6] dark:border-[#3d342c] pt-2">
        <button
          className="flex items-center justify-between w-full text-left py-1 text-[10px] font-bold tracking-wider text-[#8a8275] dark:text-[#a09789] uppercase hover:text-[#88967b] transition font-sans"
          onClick={() => setIsSlidersExpanded(!isSlidersExpanded)}
        >
          <span>Brush Size & Density</span>
          {isSlidersExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <AnimatePresence initial={false}>
          {isSlidersExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden flex flex-col gap-3.5 mt-2.5 pb-2"
            >
              {/* Brush size slider with preset bubbles */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs font-semibold text-[#4a453e] dark:text-[#ebdcc5]">
                  <span>Thickness</span>
                  <span className="font-mono bg-[#88967b]/10 text-[#626e57] dark:bg-[#88967b]/25 dark:text-[#a2b095] px-1.5 py-0.5 rounded text-[11px]">{activeSize}px</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="80"
                  value={activeSize}
                  onChange={(e) => setActiveSize(Number(e.target.value))}
                  className="w-full h-1.5 bg-[#f5f0e6] dark:bg-[#2c2621] rounded-lg appearance-none cursor-pointer accent-[#88967b]"
                />
                {/* Micro brush size indicators */}
                <div className="flex justify-between gap-1 mt-1">
                  {BRUSH_SIZES.map((size) => (
                    <button
                      key={size.value}
                      onClick={() => setActiveSize(size.value)}
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition ${
                        activeSize === size.value
                          ? 'bg-[#88967b]/20 dark:bg-[#88967b]/30 text-[#626e57] dark:text-[#a2b095]'
                          : 'bg-transparent text-[#8a8275] dark:text-[#a09789] hover:text-[#4a453e] dark:hover:text-[#fdfbf7]'
                      }`}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Opacity selector - only shown for non-eraser brushes */}
              {activeTool !== 'eraser' && (
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs font-semibold text-[#4a453e] dark:text-[#ebdcc5]">
                    <span>Pigment Opacity</span>
                    <span className="font-mono bg-[#88967b]/10 text-[#626e57] dark:bg-[#88967b]/25 dark:text-[#a2b095] px-1.5 py-0.5 rounded text-[11px]">
                      {Math.round(activeOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={activeOpacity}
                    onChange={(e) => setActiveOpacity(Number(e.target.value))}
                    className="w-full h-1.5 bg-[#f5f0e6] dark:bg-[#2c2621] rounded-lg appearance-none cursor-pointer accent-[#88967b]"
                  />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Symmetry settings collapsible section */}
      <div className="border-t border-[#e8e2d6] dark:border-[#3d342c] pt-2">
        <button
          className="flex items-center justify-between w-full text-left py-1 text-[10px] font-bold tracking-wider text-[#8a8275] dark:text-[#a09789] uppercase hover:text-[#88967b] transition font-sans"
          onClick={() => setIsSymmetryExpanded(!isSymmetryExpanded)}
        >
          <span className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#88967b]" /> Kaleidoscope Symmetry
          </span>
          {isSymmetryExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <AnimatePresence initial={false}>
          {isSymmetryExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden flex flex-col gap-3 mt-2.5"
            >
              <div className="grid grid-cols-5 gap-1">
                {(['none', 'horizontal', 'vertical', 'radial-4', 'radial-8'] as SymmetryType[]).map((sym) => {
                  const isActive = activeSymmetry === sym;
                  const labels: Record<SymmetryType, string> = {
                    none: 'Off',
                    horizontal: 'Mirror ↔',
                    vertical: 'Mirror ↕',
                    'radial-4': '4-Way ✣',
                    'radial-8': 'Mandala ✹'
                  };

                  return (
                    <button
                      key={sym}
                      onClick={() => setActiveSymmetry(sym)}
                      className={`py-2 px-1 text-[10px] font-bold rounded-lg border flex flex-col items-center justify-center transition-all ${
                        isActive
                          ? 'bg-[#88967b]/20 dark:bg-[#88967b]/25 border-[#88967b] text-[#626e57] dark:text-[#a2b095]'
                          : 'bg-[#f5f0e6]/40 hover:bg-[#ebdcc5]/60 border-[#e8e2d6] dark:bg-[#2c2621]/40 dark:hover:bg-[#2a2420] dark:border-[#3d342c] text-[#8a8275] dark:text-[#a09789]'
                      }`}
                      title={labels[sym]}
                    >
                      <span className="text-center truncate leading-none">{labels[sym].split(' ')[0]}</span>
                      <span className="text-[8px] opacity-75 mt-0.5 truncate">{labels[sym].split(' ')[1] || 'None'}</span>
                    </button>
                  );
                })}
              </div>

              {/* Show guide lines toggle */}
              {activeSymmetry !== 'none' && (
                <div className="flex items-center justify-between px-1.5 py-1.5 bg-[#f5f0e6]/30 dark:bg-zinc-800/20 rounded-xl">
                  <span className="text-xs font-semibold text-[#5a554a] dark:text-[#c5beb3]">Display Fold Guides</span>
                  <button
                    onClick={() => setShowGuides(!showGuides)}
                    className={`p-1.5 px-3 text-[10.5px] font-bold rounded-lg border transition flex items-center gap-1 ${
                      showGuides
                        ? 'bg-[#88967b] text-white border-[#88967b] shadow-sm'
                        : 'bg-[#fdfbf7] dark:bg-[#2c2621] text-[#4a453e] dark:text-[#ebdcc5] border-[#e8e2d6] dark:border-[#3d342c]'
                    }`}
                  >
                    {showGuides ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Shown
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hidden
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Background & Paper styles */}
      <div className="border-t border-[#e8e2d6] dark:border-[#3d342c] pt-2">
        <button
          className="flex items-center justify-between w-full text-left py-1 text-[10px] font-bold tracking-wider text-[#8a8275] dark:text-[#a09789] uppercase hover:text-[#88967b] transition font-sans"
          onClick={() => setIsPaperExpanded(!isPaperExpanded)}
        >
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#88967b]" /> Canvas Themes & Papers
          </span>
          {isPaperExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <AnimatePresence initial={false}>
          {isPaperExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden flex flex-col gap-3 mt-2.5 pb-2"
            >
              {/* Paper Grid templates */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-bold text-[#8a8275] dark:text-[#a09789] uppercase font-sans">Notepad Style</span>
                <div className="grid grid-cols-4 gap-1">
                  {(['blank', 'grid', 'dots', 'ruled'] as PaperStyle[]).map((paper) => {
                    const isActive = activePaper === paper;
                    const icons = {
                      blank: <MousePointerClick className="w-3.5 h-3.5" />,
                      grid: <Grid className="w-3.5 h-3.5" />,
                      dots: <SlidersHorizontal className="w-3.5 h-3.5 rotate-90" />,
                      ruled: <FileText className="w-3.5 h-3.5" />
                    };

                    return (
                      <button
                        key={paper}
                        onClick={() => setActivePaper(paper)}
                        className={`py-1.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 transition ${
                          isActive
                            ? 'bg-[#88967b]/20 dark:bg-[#88967b]/25 border-[#88967b] text-[#626e57] dark:text-[#a2b095] shadow-sm'
                            : 'bg-[#f5f0e6]/40 hover:bg-[#ebdcc5]/60 border-[#e8e2d6] dark:bg-[#2c2621]/40 dark:hover:bg-[#2a2420] dark:border-[#3d342c] text-[#8a8275] dark:text-[#a09789]'
                        }`}
                      >
                        {icons[paper]}
                        <span className="text-[9px] capitalize">{paper}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background Color Themes */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-bold text-[#8a8275] dark:text-[#a09789] uppercase font-sans">Desk Canvas Color</span>
                <div className="grid grid-cols-5 gap-1">
                  {BACKGROUNDS.map((bg) => {
                    const isActive = activeBackground.id === bg.id;
                    return (
                      <button
                        key={bg.id}
                        onClick={() => setActiveBackground(bg)}
                        style={{ backgroundColor: bg.bgColor }}
                        className={`h-7 rounded-md border text-[10px] font-semibold ${
                          bg.isDark ? 'text-gray-300' : 'text-[#4a453e]'
                        } flex items-center justify-center transition-all ${
                          isActive
                            ? 'ring-2 ring-[#88967b] scale-105 z-10'
                            : 'border-[#e8e2d6] dark:border-[#3d342c] hover:scale-102'
                        }`}
                        title={bg.label}
                      >
                        {bg.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Undo/Redo & Utility Action Bar */}
      <div className="flex flex-col gap-2 border-t border-[#e8e2d6] dark:border-[#3d342c] pt-3">
        <div className="grid grid-cols-2 gap-2">
          {/* Undo */}
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-bold transition ${
              canUndo
                ? 'bg-[#fdfbf7] hover:bg-[#ebdcc5] dark:bg-[#2c2621] dark:hover:bg-[#3d342c] text-[#4a453e] dark:text-[#f4f2ee] border-[#e8e2d6] dark:border-[#3d342c] cursor-pointer'
                : 'opacity-40 text-[#8a8275] dark:text-[#5c5449] border-[#e8e2d6] dark:border-[#3d342c] cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>

          {/* Redo */}
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-bold transition ${
              canRedo
                ? 'bg-[#fdfbf7] hover:bg-[#ebdcc5] dark:bg-[#2c2621] dark:hover:bg-[#3d342c] text-[#4a453e] dark:text-[#f4f2ee] border-[#e8e2d6] dark:border-[#3d342c] cursor-pointer'
                : 'opacity-40 text-[#8a8275] dark:text-[#5c5449] border-[#e8e2d6] dark:border-[#3d342c] cursor-not-allowed'
            }`}
          >
            Redo <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Clear master button with safety count indication */}
        <button
          onClick={onClear}
          disabled={strokesCount === 0}
          className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition ${
            strokesCount > 0
              ? 'bg-[#c67b5c]/10 hover:bg-[#c67b5c]/20 dark:bg-[#c67b5c]/15 dark:hover:bg-[#c67b5c]/25 text-[#c67b5c] border-[#c67b5c]/35 cursor-pointer'
              : 'opacity-40 text-[#8a8275] dark:text-[#5c5449] border-[#e8e2d6] dark:border-[#3d342c] cursor-not-allowed'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Doodle {strokesCount > 0 && `(${strokesCount})`}
        </button>
      </div>

      {/* Export / Sharing Panel */}
      <div className="flex flex-col gap-1.5 border-t border-[#e8e2d6] dark:border-[#3d342c] pt-3">
        <label className="text-[10px] font-bold tracking-wider text-[#8a8275] dark:text-[#a09789] uppercase font-sans">Export artwork</label>
        <div className="grid grid-cols-3 gap-1.5 font-sans">
          <button
            onClick={onExportPNG}
            disabled={strokesCount === 0}
            className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[10px] font-bold border transition duration-150 ${
              strokesCount > 0
                ? 'bg-[#f5f0e6]/55 hover:bg-[#ebdcc5]/70 dark:bg-[#2c2621]/40 dark:hover:bg-[#2a2420] text-[#4a453e] dark:text-[#ebdcc5] border-[#e8e2d6] dark:border-[#3d342c] cursor-pointer active:scale-95'
                : 'opacity-40 text-[#8a8275] border-[#e8e2d6]/60 dark:border-[#3d342c]/40 cursor-not-allowed'
            }`}
            title="Download crisp 2x resolution PNG"
          >
            <Image className="w-3.5 h-3.5 text-[#88967b] dark:text-[#a2b095]" />
            <span>PNG Image</span>
          </button>

          <button
            onClick={onExportSVG}
            disabled={strokesCount === 0}
            className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[10px] font-bold border transition duration-150 ${
              strokesCount > 0
                ? 'bg-[#f5f0e6]/55 hover:bg-[#ebdcc5]/70 dark:bg-[#2c2621]/40 dark:hover:bg-[#2a2420] text-[#4a453e] dark:text-[#ebdcc5] border-[#e8e2d6] dark:border-[#3d342c] cursor-pointer active:scale-95'
                : 'opacity-40 text-[#8a8275] border-[#e8e2d6]/60 dark:border-[#3d342c]/40 cursor-not-allowed'
            }`}
            title="Export full resolution vector SVG"
          >
            <FileCode className="w-3.5 h-3.5 text-[#88967b] dark:text-[#a2b095]" />
            <span>Vector SVG</span>
          </button>

          <button
            onClick={onCopyImage}
            disabled={strokesCount === 0}
            className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[10px] font-bold border transition duration-150 ${
              strokesCount > 0
                ? 'bg-[#f5f0e6]/55 hover:bg-[#ebdcc5]/70 dark:bg-[#2c2621]/40 dark:hover:bg-[#2a2420] text-[#4a453e] dark:text-[#ebdcc5] border-[#e8e2d6] dark:border-[#3d342c] cursor-pointer active:scale-95'
                : 'opacity-40 text-[#8a8275] border-[#e8e2d6]/60 dark:border-[#3d342c]/40 cursor-not-allowed'
            }`}
            title="Copy directly to your clipboard"
          >
            <Copy className="w-3.5 h-3.5 text-[#88967b] dark:text-[#a2b095]" />
            <span>Copy Board</span>
          </button>
        </div>
      </div>

      {/* Info / Guide Modal */}
      <AnimatePresence>
        {showInfoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4a453e]/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#fdfbf7] dark:bg-[#1a1715] border border-[#e8e2d6] dark:border-[#3d342c] rounded-[32px] p-6 max-w-sm w-full shadow-2xl relative"
            >
              <h3 className="text-lg font-serif font-bold text-[#4a453e] dark:text-[#f4f2ee] flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-[#88967b]" /> SketchPad Guide
              </h3>
              <div className="text-xs text-[#5a554a] dark:text-[#c5beb3] space-y-2.5 leading-relaxed font-sans">
                <p>
                  Welcome to <strong>SketchPad</strong>, a distraction-free sandbox for freeform sketching, note-taking, and doodling.
                </p>
                <div className="space-y-1">
                  <div className="font-bold text-[#4a453e] dark:text-[#ebdcc5]">💡 Cool tools to try:</div>
                  <ul className="list-disc pl-4 space-y-1 text-[#6e685c] dark:text-[#a59f93] text-[11px]">
                    <li><strong>Kaleidoscope Symmetry:</strong> Enable 'Mandala' or '4-Way' to create complex, mesmerizing radial designs!</li>
                    <li><strong>Specialty Brushes:</strong> Switch to 'Neon Glow' for vibrant neon lights, or 'Chisel Hand' for professional calligraphy.</li>
                    <li><strong>Notepad Paper styles:</strong> Switch to 'Ruled' or 'Grid' background under 'Canvas Themes'.</li>
                    <li><strong>Durable local saving:</strong> Close the tab with conviction — your drawing status is automatically saved!</li>
                  </ul>
                </div>
                <p className="text-[10px] text-[#8a8275] dark:text-[#a09789] italic mt-3 border-t border-[#e8e2d6] dark:border-[#3d342c] pt-2.5">
                  Designed for everyone • Zero accounts • Natural Tones Edition.
                </p>
              </div>
              <button
                onClick={() => setShowInfoModal(false)}
                className="mt-5 w-full py-2 bg-[#88967b] hover:bg-[#6e7b62] text-white rounded-xl text-xs font-bold transition shadow-md shadow-[#88967b]/20"
              >
                Let's Draw!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
