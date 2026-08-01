import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  RotateCcw,
  Check,
  AlertCircle,
  HelpCircle,
  Compass,
  Palette,
  FileCode,
  Image as ImageIcon
} from 'lucide-react';
import { Stroke, ToolType, SymmetryType, PaperStyle, ShapeType } from './types';
import { BACKGROUNDS } from './constants';
import { DrawingCanvas } from './components/DrawingCanvas';
import { Toolbar } from './components/Toolbar';
import { exportToPNG, exportToSVG, copyCanvasToClipboard } from './utils/exportUtils';

export default function App() {
  // Global canvas properties
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [undoStack, setUndoStack] = useState<Stroke[][]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[][]>([]);

  // Brush state configuration
  const [activeTool, setActiveTool] = useState<ToolType>('pen');
  const [activeColor, setActiveColor] = useState<string>('#4a453e');
  const [activeSize, setActiveSize] = useState<number>(6);
  const [activeOpacity, setActiveOpacity] = useState<number>(1);
  const [activeSymmetry, setActiveSymmetry] = useState<SymmetryType>('none');
  const [activePaper, setActivePaper] = useState<PaperStyle>('blank');
  const [activeBackground, setActiveBackground] = useState(BACKGROUNDS[0]);
  const [activeShape, setActiveShape] = useState<ShapeType>('freehand');
  
  // UI States
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 1. Recover last drawn masterwork from localStorage on initial build load
  useEffect(() => {
    try {
      const savedStrokes = localStorage.getItem('sketchpad_strokes');
      const savedBgId = localStorage.getItem('sketchpad_bg_id');
      const savedPaper = localStorage.getItem('sketchpad_paper');
      const savedTool = localStorage.getItem('sketchpad_tool');
      const savedShape = localStorage.getItem('sketchpad_shape');

      if (savedStrokes) {
        setStrokes(JSON.parse(savedStrokes));
      }
      if (savedBgId) {
        const bgMatch = BACKGROUNDS.find((b) => b.id === savedBgId);
        if (bgMatch) setActiveBackground(bgMatch);
      }
      if (savedPaper) {
        setActivePaper(savedPaper as PaperStyle);
      }
      if (savedTool) {
        setActiveTool(savedTool as ToolType);
      }
      if (savedShape) {
        setActiveShape(savedShape as ShapeType);
      }
    } catch (e) {
      console.error('Failed to restore SketchPad cache:', e);
    }
  }, []);

  // 2. Persistent caching of drawings to guarantee offline safety
  useEffect(() => {
    try {
      localStorage.setItem('sketchpad_strokes', JSON.stringify(strokes));
      localStorage.setItem('sketchpad_bg_id', activeBackground.id);
      localStorage.setItem('sketchpad_paper', activePaper);
      localStorage.setItem('sketchpad_tool', activeTool);
      localStorage.setItem('sketchpad_shape', activeShape);
    } catch (e) {
      console.warn('LocalStorage limit reached or disabled. Cache skipped.', e);
    }
  }, [strokes, activeBackground, activePaper, activeTool, activeShape]);

  // Sync color changes: if current color is default, adjust color palette to align with theme choice
  useEffect(() => {
    // If background theme is dark, shift default Charcoal stroke to clean white paper ink!
    if (activeBackground.isDark && activeColor === '#4a453e') {
      setActiveColor('#ffffff');
    } else if (!activeBackground.isDark && activeColor === '#ffffff') {
      setActiveColor('#4a453e');
    }
  }, [activeBackground]);

  // Trigger brief floating notifications
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  // 3. Perfect vector undo stack push
  const handleUndoStackPush = useCallback((historicalStrokes: Stroke[]) => {
    setUndoStack((prev) => [...prev, historicalStrokes]);
    // Starting a new line path cancels future redo stacks!
    setRedoStack([]);
  }, []);

  const handleStrokesChange = useCallback((newStrokes: Stroke[]) => {
    setStrokes(newStrokes);
  }, []);

  // Undo triggers
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    
    // Grab last save state
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    
    // Save current strokes into redo
    setRedoStack((prev) => [...prev, strokes]);
    setStrokes(previous);
    showToast('Undo performed');
  }, [undoStack, strokes]);

  // Redo triggers
  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;

    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));

    // Store state in undo
    setUndoStack((prev) => [...prev, strokes]);
    setStrokes(next);
    showToast('Redo performed');
  }, [redoStack, strokes]);

  const handleClear = () => {
    setUndoStack((prev) => [...prev, strokes]);
    setStrokes([]);
    setRedoStack([]);
    setShowClearConfirm(false);
    showToast('Canvas cleared. Click Undo if you made a mistake!');
  };

  // Keyboard shortcut bounds
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo: Meta+Z or Ctrl+Z
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
      // Redo: Meta+Shift+Z or Ctrl+Shift+Z or Ctrl+Y
      if (
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'z') ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y')
      ) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Exporters execution
  const handleExportPNG = () => {
    const canvasStage = document.getElementById('canvas-stage');
    if (!canvasStage) return;

    exportToPNG(strokes, { width: canvasStage.clientWidth, height: canvasStage.clientHeight }, activePaper, activeBackground);
    showToast('Your masterpiece has been downloaded as a high-resolution PNG!');
  };

  const handleExportSVG = () => {
    const canvasStage = document.getElementById('canvas-stage');
    if (!canvasStage) return;

    exportToSVG(strokes, { width: canvasStage.clientWidth, height: canvasStage.clientHeight }, activePaper, activeBackground);
    showToast('Vector file exported successfully! Open in Illustrator, Figma or web browsers.');
  };

  const handleCopyClipboard = async () => {
    const canvasStage = document.getElementById('canvas-stage');
    if (!canvasStage) return;

    const success = await copyCanvasToClipboard(
      strokes,
      { width: canvasStage.clientWidth, height: canvasStage.clientHeight },
      activePaper,
      activeBackground
    );

    if (success) {
      showToast('Masterpiece copied to clipboard! Paste it directly into messages, docs, or slide decks.');
    } else {
      showToast('Clipboard copy failed. Try downloading as PNG instead.');
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen overflow-hidden bg-[#f5f0e6] dark:bg-[#1a1715] font-sans p-3 md:p-6 gap-4 relative">
      
      {/* 4. Canvas Stage Container Frame (Visual Notebook on a desk style) */}
      <div className="flex-1 flex flex-col h-[calc(100vh-270px)] md:h-full relative overflow-hidden">
        <div className="absolute top-4 left-4 z-20 flex gap-1.5 pointer-events-none">
          {/* Active status pill */}
          <div className="px-3 py-1.5 rounded-full bg-[#fdfbf7]/90 dark:bg-[#2c2621]/90 backdrop-blur-md border border-[#e8e2d6] dark:border-[#3d342c] text-[10.5px] font-bold text-[#4a453e] dark:text-[#dcd6cd] flex items-center gap-1.5 shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-[#88967b] animate-pulse" />
            <span className="font-sans">Ready to Sketch</span>
          </div>

          {activeSymmetry !== 'none' && (
            <div className="px-3 py-1.5 rounded-full bg-[#88967b]/15 dark:bg-[#88967b]/20 backdrop-blur-md border border-[#88967b]/30 text-[10.5px] font-bold text-[#626e57] dark:text-[#a2b095] flex items-center gap-1.5 shadow-sm">
              <Compass className="w-3.5 h-3.5 animate-spin-slow text-[#88967b]" />
              <span className="font-sans">Symmetry Lock Active</span>
            </div>
          )}
        </div>

        {/* The Actual Canvas Component Wrapper Layout */}
        <div className="w-full h-full p-1 bg-[#fdfbf7]/40 dark:bg-[#1a1715]/40 rounded-[28px] md:rounded-[36px] border border-[#e8e2d6]/30 shadow-inner flex items-center justify-center relative">
          <DrawingCanvas
            activeTool={activeTool}
            activeColor={activeColor}
            activeSize={activeSize}
            activeOpacity={activeOpacity}
            activeSymmetry={activeSymmetry}
            activePaper={activePaper}
            activeBackground={activeBackground}
            activeShape={activeShape}
            strokes={strokes}
            onStrokesChange={handleStrokesChange}
            onUndoStackPush={handleUndoStackPush}
            showGuides={showGuides}
          />
        </div>
      </div>

      {/* 5. Collapsible / Detached Control Panel Column */}
      <div className="h-fit md:h-full overflow-y-auto max-h-[250px] md:max-h-none flex-shrink-0 flex items-stretch">
        <Toolbar
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          activeColor={activeColor}
          setActiveColor={setActiveColor}
          activeSize={activeSize}
          setActiveSize={setActiveSize}
          activeOpacity={activeOpacity}
          setActiveOpacity={setActiveOpacity}
          activeSymmetry={activeSymmetry}
          setActiveSymmetry={setActiveSymmetry}
          activePaper={activePaper}
          setActivePaper={setActivePaper}
          activeBackground={activeBackground}
          setActiveBackground={setActiveBackground}
          activeShape={activeShape}
          setActiveShape={setActiveShape}
          showGuides={showGuides}
          setShowGuides={setShowGuides}
          onUndo={handleUndo}
          onRedo={handleRedo}
          canUndo={undoStack.length > 0}
          canRedo={redoStack.length > 0}
          onClear={() => setShowClearConfirm(true)}
          onExportPNG={handleExportPNG}
          onExportSVG={handleExportSVG}
          onCopyImage={handleCopyClipboard}
          strokesCount={strokes.length}
        />
      </div>

      {/* 6. Toast floating banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 rounded-2xl bg-gray-900/95 dark:bg-white text-white dark:text-gray-900 shadow-xl backdrop-blur-md max-w-sm border border-white/10 dark:border-zinc-200"
          >
            <div className="p-1 bg-white/10 dark:bg-gray-100 rounded-lg text-emerald-400 dark:text-emerald-600">
              <Check className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold leading-tight font-sans select-none">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 7. Canvas Erasing Safety Dialog */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4a453e]/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#fdfbf7] dark:bg-[#1a1715] border border-[#e8e2d6] dark:border-[#3d342c] rounded-[32px] p-6.5 max-w-sm w-full shadow-2xl relative"
            >
              <div className="w-12 h-12 rounded-full bg-[#c67b5c]/10 text-[#c67b5c] flex items-center justify-center mb-4">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-serif font-bold text-[#4a453e] dark:text-[#f4f2ee] mb-2 leading-none">Erase whole sketch?</h2>
              <p className="text-xs text-[#5a554a] dark:text-[#c5beb3] tracking-wide leading-relaxed mb-5 font-sans">
                This operation will clear all {strokes.length} lines on your board. You can undo this immediately, but the active redo stack history will be lost.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="py-2.5 bg-[#f5f0e6] hover:bg-[#ebdcc5] dark:bg-[#2a2420] dark:hover:bg-[#3d342c] text-[#4a453e] dark:text-[#f4f2ee] rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClear}
                  className="py-2.5 bg-[#c67b5c] hover:bg-[#b06749] text-white rounded-xl text-xs font-bold transition shadow-md shadow-[#c67b5c]/20"
                >
                  Yes, Erase Board
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

