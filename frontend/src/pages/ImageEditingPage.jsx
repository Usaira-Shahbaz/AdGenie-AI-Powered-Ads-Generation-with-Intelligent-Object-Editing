import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { 
  FaUndo, FaRedo, FaDownload, FaCheck, FaTimes, FaFilter, FaSlidersH, 
  FaCrop, FaLayerGroup, FaRedoAlt, FaTrash, FaPlus, FaObjectGroup, FaObjectUngroup,
  FaBold, FaItalic, FaAlignLeft, FaAlignCenter, FaAlignRight, FaImage, 
  FaArrowsAlt, FaExpand, FaCloudUploadAlt, FaMagic, FaLock, FaUnlock, FaMinus
} from 'react-icons/fa';
import { HiOutlineArrowSmUp, HiOutlineArrowSmDown } from "react-icons/hi";
import { MdOutlineFlip, MdOutlineRotateRight } from "react-icons/md";
import { TbRotate } from "react-icons/tb";
import { toast } from 'react-hot-toast';


// ─── Constants & Assets ──────────────────────────────────────────────────────
const TB_ROTATE_SVG = `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19.95 11a8 8 0 1 0 -.5 4m.5 5v-5h-5" /></svg>')}`;
const rotateIconImg = new Image();
rotateIconImg.src = TB_ROTATE_SVG;

// ─── Fabric.js Loader ────────────────────────────────────────────────────────
let fabricPromise = null;
const loadFabric = () => {
  if (fabricPromise) return fabricPromise;
  fabricPromise = new Promise((resolve, reject) => {
    if (window.fabric) { resolve(window.fabric); return; }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js';
    script.onload = () => resolve(window.fabric);
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return fabricPromise;
};

// ─── Constants ───────────────────────────────────────────────────────────────
const TOOLS = [
  { id: 'filter', label: 'Filters', icon: FaFilter },
  { id: 'adjust', label: 'Adjust', icon: FaSlidersH },
  { id: 'text', label: 'Text', icon: FaMagic },
  { id: 'crop', label: 'Crop', icon: FaCrop },
  { id: 'layers', label: 'Layers', icon: FaLayerGroup },
  { id: 'transform', label: 'Modify', icon: MdOutlineRotateRight },
  { id: 'assets', label: 'Assets', icon: FaPlus },
];


const FILTERS = [
  { id: 'original', name: 'Original', css: '' },
  { id: 'vibrant', name: 'Vibrant', css: 'saturate(2) contrast(1.2)' },
  { id: 'warm', name: 'Warm', css: 'sepia(0.4) hue-rotate(-10deg) brightness(1.1)' },
  { id: 'cool', name: 'Cool', css: 'hue-rotate(180deg) saturate(1.3)' },
  { id: 'contrast', name: 'Contrast', css: 'contrast(1.8) brightness(1.1)' },
  { id: 'vintage', name: 'Vintage', css: 'sepia(0.7) contrast(1.2) saturate(1.1)' },
  { id: 'bw', name: 'B&W', css: 'grayscale(1) contrast(1.5)' },
  { id: 'fade', name: 'Fade', css: 'brightness(1.1) contrast(0.8) saturate(0.7)' },
  { id: 'chrome', name: 'Chrome', css: 'saturate(1.4) contrast(1.3) brightness(1.05)' },
  { id: 'noir', name: 'Noir', css: 'grayscale(1) brightness(0.7) contrast(2)' },
];

const FONTS = ['Arial', 'Georgia', 'Courier New', 'Verdana', 'Times New Roman', 'Trebuchet MS', 'Impact', 'Comic Sans MS'];

const CROP_ASPECTS = [
  { id: 'free', label: 'Free' },
  { id: '1:1', label: '1:1', w: 1, h: 1 },
  { id: '16:9', label: '16:9', w: 16, h: 9 },
  { id: '4:3', label: '4:3', w: 4, h: 3 },
  { id: '3:2', label: '3:2', w: 3, h: 2 },
  { id: '9:16', label: '9:16', w: 9, h: 16 },
];

const THEME = {
  primary: '#5bf0a5',
  secondary: '#3dd989',
  accent: 'linear-gradient(135deg, #5bf0a5 0%, #3dd989 100%)',
  bg: '#000000',
  panel: '#0a0a0a',
  surface: '#111111',
  border: 'rgba(255, 255, 255, 0.1)',
  text: '#ffffff',
  textMuted: 'rgba(255, 255, 255, 0.5)',
  glass: 'rgba(5, 5, 5, 0.8)',
  shadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
};


// ─── Small sub-components ─────────────────────────────────────────────────────
const Slider = ({ label, value, min, max, step = 1, onChange, unit = '' }) => (
  <div style={{ marginBottom: 24 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
      <span style={{ fontSize: 11, color: THEME.textMuted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
      <span style={{ fontSize: 12, color: THEME.primary, fontWeight: 800, fontFamily: 'monospace', background: `${THEME.primary}15`, padding: '2px 6px', borderRadius: 4 }}>{value}{unit}</span>
    </div>
    <div style={{ position: 'relative', height: 28, display: 'flex', alignItems: 'center' }}>
      <div style={{ position: 'absolute', width: '100%', height: 4, borderRadius: 10, background: 'rgba(255,255,255,0.05)' }} />
      <motion.div 
        initial={false}
        animate={{ width: `${((value - min) / (max - min)) * 100}%` }}
        style={{
          position: 'absolute', height: 4, borderRadius: 10,
          background: THEME.accent,
          boxShadow: `0 0 15px ${THEME.primary}66`
        }} 
      />
      <input
        type="range" min={min} max={max} step={step} value={value || 0}
        onChange={e => {
          const v = Number(e.target.value);
          if (!isNaN(v)) onChange(v);
        }}
        style={{
          position: 'absolute', width: '100%', height: '100%',
          opacity: 0, cursor: 'pointer', zIndex: 10, margin: 0, padding: 0
        }}
      />
      <motion.div 
        initial={false}
        animate={{ left: `calc(${(((value || 0) - min) / (max - min)) * 100}% - 8px)` }}
        style={{
          position: 'absolute', width: 16, height: 16, borderRadius: '50%',
          background: '#fff', border: `3px solid ${THEME.primary}`,
          boxShadow: '0 0 10px rgba(0,0,0,0.5)',
          pointerEvents: 'none',
        }} 
      />
    </div>
  </div>
);


const FilterThumbnail = ({ filter, imageSrc, isActive, onClick }) => (
  <motion.div
    whileHover={{ scale: 1.05, y: -2 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    style={{
      cursor: 'pointer', borderRadius: 16, overflow: 'hidden',
      border: `2px solid ${isActive ? THEME.primary : 'rgba(255,255,255,0.05)'}`,
      background: THEME.surface,
      boxShadow: isActive ? `0 0 20px ${THEME.primary}33` : 'none',
      transition: 'border-color 0.2s',
    }}
  >
    <div style={{ aspectRatio: '1', overflow: 'hidden', background: '#000' }}>
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={filter.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', filter: filter.css || 'none', display: 'block' }}
        />
      ) : (
        <div style={{
          width: '100%', height: '100%',
          background: THEME.surface,
          filter: filter.css || 'none'
        }} />
      )}
    </div>
    <div style={{
      textAlign: 'center', fontSize: 10, padding: '8px 2px',
      fontWeight: 800, color: isActive ? THEME.primary : THEME.textMuted,
      background: isActive ? `${THEME.primary}10` : 'transparent',
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    }}>
      {filter.name}
    </div>
  </motion.div>
);


const PanelTitle = ({ children }) => (
  <h3 style={{ fontSize: 14, fontWeight: 900, color: THEME.text, marginBottom: 20, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>{children}</h3>
);

const SectionLabel = ({ children }) => (
  <p style={{
    fontSize: 11, fontWeight: 800, color: THEME.textMuted,
    letterSpacing: '0.06em', textTransform: 'uppercase',
    marginBottom: 10, marginTop: 6
  }}>{children}</p>
);

const Divider = () => <div style={{ margin: '16px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }} />;

const Toggle = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    style={{
      position: 'relative', width: 44, height: 24, borderRadius: 20,
      background: value ? THEME.accent : 'rgba(255,255,255,0.05)',
      border: `1px solid ${value ? THEME.primary : 'rgba(255,255,255,0.1)'}`, 
      cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      flexShrink: 0, padding: 0,
      boxShadow: value ? `0 0 15px ${THEME.primary}33` : 'none',
    }}
  >
    <motion.div 
      animate={{ left: value ? 22 : 4 }}
      style={{
        position: 'absolute', top: 3, width: 16, height: 16,
        borderRadius: '50%', background: '#fff',
        boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
      }} 
    />
  </button>
);


// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const ImageEditingPage = () => {
  const location = useLocation();
  const [done, setDone] = useState(false);
  const [doneImageUrl, setDoneImageUrl] = useState(null);

  const canvasContainerRef = useRef(null);
  const canvasElRef = useRef(null);
  const fabricRef = useRef(null);
  const mainImageRef = useRef(null);
  const cropRectRef = useRef(null);
  const isImageLoadingRef = useRef(false);
  // Keep a ref to current activeFilterId and adjustments for use in export
  const activeFilterIdRef = useRef('original');
  const adjustmentsRef = useRef({ brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0, opacity: 100 });

  // UI State
  const [activeTool, setActiveTool] = useState('filter');
  const [isReady, setIsReady] = useState(false);
  const [imageSrc, setImageSrc] = useState(location.state?.image || null);
  const [canvasSize, setCanvasSize] = useState({ w: 900, h: 600 });

  // Layer state
  const [layers, setLayers] = useState([]);
  const [selectedLayerId, setSelectedLayerId] = useState(null);

  // Filter/Adjust state
  const [activeFilterId, setActiveFilterId] = useState('original');
  const [adjustments, setAdjustments] = useState({
    brightness: 100, contrast: 100, saturation: 100, blur: 0,
    hue: 0, opacity: 100
  });

  // Text state
  const [textProps, setTextProps] = useState({
    text: 'Your Text Here', color: '#ffffff', size: 48,
    font: 'Arial', bold: false, italic: false, align: 'center',
    stroke: false, strokeColor: '#000000', strokeWidth: 2,
    shadow: false, shadowColor: '#000000', shadowBlur: 5,
    letterSpacing: 0, lineHeight: 1.2,
    bgColor: 'transparent', bgPadding: 10,
  });

  // Transform state
  const [transforms, setTransforms] = useState({
    scaleX: 1, scaleY: 1, rotation: 0,
    flipH: false, flipV: false, skewX: 0, skewY: 0
  });

  // Crop state
  const [isCropping, setIsCropping] = useState(false);

  // Workspace state
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(100);

  const [cropAspect, setCropAspect] = useState('free');

  // Download Options State
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadConfig, setDownloadConfig] = useState({
    format: 'png',
    width: 1080,
    height: 1080,
    quality: 0.9,
    lockAspect: true,
    filename: 'my-design'
  });

  // History
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // Keep refs in sync
  useEffect(() => { activeFilterIdRef.current = activeFilterId; }, [activeFilterId]);
  useEffect(() => { adjustmentsRef.current = adjustments; }, [adjustments]);

  // ── Export helper: renders canvas to a proper image dataURL ──────────────
  // This is the KEY fix: we render to an offscreen canvas at the desired resolution
  // so all fabric filters (applied to pixel data) are captured correctly.
  const getExportDataUrl = useCallback(async (targetWidth, targetHeight, format, quality) => {
    const fc = fabricRef.current;
    if (!fc) return null;

    // Deselect everything so no selection handles appear in export
    fc.discardActiveObject();
    fc.renderAll();

    // Wait a tick for rendering to complete
    await new Promise(r => setTimeout(r, 100));

    const currentW = fc.width;
    const currentH = fc.height;

    // Calculate multiplier based on target dimensions
    const multiplierW = targetWidth / currentW;
    const multiplierH = targetHeight / currentH;
    // Use the smaller multiplier to maintain aspect ratio, or let user choose
    const multiplier = Math.min(multiplierW, multiplierH);

    const exportFormat = format === 'jpg' ? 'jpeg' : (format || 'png');
    const exportQuality = (format === 'png') ? 1 : (quality || 0.9);

    try {
      // toDataURL with multiplier bakes all fabric filters into the pixel data
      const dataUrl = fc.toDataURL({
        format: exportFormat,
        quality: exportQuality,
        multiplier: multiplier,
        enableRetinaScaling: false,
      });

      // Validate the dataUrl is a real image (not empty/corrupt)
      if (!dataUrl || dataUrl === 'data:,' || dataUrl.length < 100) {
        throw new Error('Canvas export produced empty result');
      }

      return dataUrl;
    } catch (err) {
      console.error('Primary export failed, trying fallback:', err);

      // FALLBACK: Draw canvas to a new offscreen canvas
      try {
        const sourceCanvas = fc.getElement(); // The underlying HTMLCanvasElement
        const offscreen = document.createElement('canvas');
        offscreen.width = Math.round(currentW * multiplier);
        offscreen.height = Math.round(currentH * multiplier);
        const ctx = offscreen.getContext('2d');
        ctx.drawImage(sourceCanvas, 0, 0, offscreen.width, offscreen.height);
        return offscreen.toDataURL(`image/${exportFormat}`, exportQuality);
      } catch (fallbackErr) {
        console.error('Fallback export also failed:', fallbackErr);
        return null;
      }
    }
  }, []);

  // ── Common Download Helper ───────────────────────────────────────────────
  const triggerDownload = useCallback(async (dataUrl, name, format) => {
    if (!dataUrl) {
      alert('Export failed — no image data. Please try again.');
      return;
    }
    try {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${name || 'design'}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Download failed:', err);
      // Last resort: open in new tab
      window.open(dataUrl, '_blank');
    }
  }, []);

  // ── Compute canvas dimensions based on container ─────────────────────────
  const updateCanvasSize = useCallback(() => {
    if (!canvasContainerRef.current) return;
    const container = canvasContainerRef.current;
    // Use a fixed internal safety margin
    const W = container.clientWidth - 40;
    const H = container.clientHeight - 40;
    setCanvasSize({ w: Math.max(400, W), h: Math.max(300, H) });
  }, []);


  // ── Init Fabric ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let destroyed = false;
    updateCanvasSize();

    loadFabric().then(fabric => {
      if (destroyed || !canvasElRef.current) return;

      const container = canvasContainerRef.current;
      const W = container ? container.clientWidth - 40 : 900;
      const H = container ? container.clientHeight - 40 : 600;

      const fc = new fabric.Canvas(canvasElRef.current, {
        width: W,
        height: H,
        backgroundColor: '#111111',
        preserveObjectStacking: true,
        selection: true,
        enableRetinaScaling: false,
      });
      fabricRef.current = fc;

      try {
        // ── Canva-Style Professional Selection Handles ───────────────────────────
        fabric.Object.prototype.set({
          transparentCorners: false,
          cornerColor: '#ffffff',
          cornerStrokeColor: '#5bf0a5',
          borderColor: '#5bf0a5',
          cornerSize: 12,
          cornerStyle: 'circle',
          borderDashArray: null, // Solid line like Canva
          borderScaleFactor: 2.5,
          padding: 0, // Sit tight on the edge like Canva
          rotatingPointOffset: 30,
          selectionBackgroundColor: 'transparent',
        });

        // Move rotation handle to the bottom (Canva style)
        fabric.Object.prototype.controls.mtr = new fabric.Control({
          x: 0,
          y: 0.5,
          offsetY: 30,
          sizeX: 24,
          sizeY: 24,
          actionHandler: fabric.controlsUtils.rotationWithSnapping,
          cursorStyleHandler: fabric.controlsUtils.rotationCursorStyleHandler,
          actionName: 'rotate',
          render: (ctx, left, top, styleOverride, fabricObject) => {
            const size = 24;
            ctx.save();
            ctx.translate(left, top);
            
            // 1. White circle background
            ctx.beginPath();
            ctx.arc(0, 0, size / 2, 0, Math.PI * 2, false);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            
            // 2. Mint Green border
            ctx.strokeStyle = '#5bf0a5';
            ctx.lineWidth = 2;
            ctx.stroke();

            // 3. Draw pre-loaded SVG icon (Sharp & Clean)
            if (rotateIconImg.complete) {
              ctx.drawImage(rotateIconImg, -size/4, -size/4, size/2, size/2);
            }
            
            ctx.restore();
          }
        });
      } catch (err) {
        console.warn("Custom controls failed to initialize:", err);
      }


      fc.on('selection:created', e => handleFabricSelection(e.selected?.[0]));
      fc.on('selection:updated', e => handleFabricSelection(e.selected?.[0]));
      fc.on('selection:cleared', () => { setSelectedLayerId(null); });

      // ── Mouse Wheel Zoom (Canva Style) ────────────────────────────────────────
      fc.on('mouse:wheel', (opt) => {
        const delta = opt.e.deltaY;
        let zoom = fc.getZoom();
        zoom *= 0.999 ** delta;
        if (zoom > 20) zoom = 20;
        if (zoom < 0.01) zoom = 0.01;
        fc.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
        setZoomLevel(Math.round(zoom * 100));
        opt.e.preventDefault();
        opt.e.stopPropagation();
      });

      // ── Panning (Alt + Drag) ──────────────────────────────────────────────────
      fc.on('mouse:down', (opt) => {
        if (opt.e.altKey === true) {
          fc.isDragging = true;
          fc.selection = false;
          fc.lastPosX = opt.e.clientX;
          fc.lastPosY = opt.e.clientY;
        }
      });
      fc.on('mouse:move', (opt) => {
        if (fc.isDragging) {
          const e = opt.e;
          const vpt = fc.viewportTransform;
          vpt[4] += e.clientX - fc.lastPosX;
          vpt[5] += e.clientY - fc.lastPosY;
          fc.requestRenderAll();
          fc.lastPosX = e.clientX;
          fc.lastPosY = e.clientY;
        }
      });
      fc.on('mouse:up', () => {
        fc.setViewportTransform(fc.viewportTransform);
        fc.isDragging = false;
        fc.selection = true;
      });

      setIsReady(true);
      syncLayers();
    });

    return () => {
      destroyed = true;
      if (fabricRef.current) {
        try { fabricRef.current.dispose(); } catch (e) {}
        fabricRef.current = null;
      }
    };
  }, []);

  // ── Resize canvas when window resizes ────────────────────────────────────
  useEffect(() => {
    const handleResize = () => {
      if (!canvasContainerRef.current || !fabricRef.current) return;
      const container = canvasContainerRef.current;
      const W = Math.max(400, container.clientWidth - 4);
      const H = Math.max(300, container.clientHeight - 4);
      fabricRef.current.setWidth(W);
      fabricRef.current.setHeight(H);
      setCanvasSize({ w: W, h: H });

      if (mainImageRef.current) {
        mainImageRef.current.set({ left: W / 2, top: H / 2 });
        fabricRef.current.renderAll();
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarVisible, imageSrc]);




  // ── Load image onto canvas ────────────────────────────────────────────────
  const loadImageOnCanvas = useCallback((fabric, fc, src) => {
    if (isImageLoadingRef.current) return;
    isImageLoadingRef.current = true;

    fabric.Image.fromURL(src, (img) => {
      if (!img || !fc) { isImageLoadingRef.current = false; return; }
      const W = fc.width;
      const H = fc.height;
      // Increase fit scale to 0.98 to maximize screen usage
      const scaleToFit = Math.min(W / img.width, H / img.height) * 0.98;


      img.set({
        left: W / 2, top: H / 2,
        originX: 'center', originY: 'center',
        scaleX: scaleToFit, scaleY: scaleToFit,
        selectable: true,
        data: { type: 'image', id: 'main-image', name: 'Background Image' }
      });
      img._originalScale = scaleToFit;

      const oldImages = fc.getObjects().filter(o => o.data?.type === 'image');
      oldImages.forEach(o => fc.remove(o));

      fc.insertAt(img, 0, false);
      fc.renderAll();
      mainImageRef.current = img;
      isImageLoadingRef.current = false;
      syncLayers();
      applyImageFilterToObj(img, activeFilterIdRef.current, adjustmentsRef.current);
    }, { crossOrigin: 'anonymous' });
  }, []);

  useEffect(() => {
    if (!imageSrc || !isReady || !fabricRef.current) return;
    const fabric = window.fabric;
    if (!fabric) return;
    loadImageOnCanvas(fabric, fabricRef.current, imageSrc);
  }, [imageSrc, isReady]);

  const syncLayers = useCallback(() => {
    if (!fabricRef.current) return;
    const objects = fabricRef.current.getObjects();
    setLayers(objects.map((o, i) => ({
      id: o.data?.id || `obj-${i}`,
      name: o.data?.name || (o.type === 'i-text' || o.type === 'textbox' ? `Text: ${(o.text || '').substring(0, 15)}` : o.type === 'image' ? 'Image' : `Shape ${i + 1}`),
      type: o.type,
      visible: o.visible !== false,
      locked: o.lockMovementX || false,
      object: o,
      index: i,
    })));
  }, []);

  const toggleLayerLock = useCallback((obj) => {
    if (!obj) return;
    const isLocked = !obj.lockMovementX;
    obj.set({
      lockMovementX: isLocked,
      lockMovementY: isLocked,
      lockRotation: isLocked,
      lockScalingX: isLocked,
      lockScalingY: isLocked,
      editable: !isLocked,
      hasControls: !isLocked,
      hoverCursor: isLocked ? 'not-allowed' : 'move',
    });
    if (!obj.data) obj.data = {};
    obj.data.locked = isLocked;
    fabricRef.current?.renderAll();
    syncLayers();
    toast(isLocked ? "Layer Locked" : "Layer Unlocked", { icon: isLocked ? '🔒' : '🔓' });
  }, [syncLayers]);

  const handleGroup = useCallback(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    const activeObject = fc.getActiveObject();
    if (!activeObject || activeObject.type !== 'activeSelection') {
      toast.error("Shift+Click multiple objects to group", { icon: '🤝' });
      return;
    }
    activeObject.toGroup();
    fc.renderAll();
    syncLayers();
    toast.success("Grouped!");
  }, [syncLayers]);

  const handleUngroup = useCallback(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    const activeObject = fc.getActiveObject();
    if (!activeObject || activeObject.type !== 'group') {
      toast.error("Select a group to ungroup");
      return;
    }
    activeObject.toActiveSelection();
    fc.renderAll();
    syncLayers();
    toast.success("Ungrouped!");
  }, [syncLayers]);

  const handleFabricSelection = useCallback((obj) => {
    if (!obj) {
      setSelectedLayerId(null);
      return;
    }
    const id = obj.data?.id || `obj-${Date.now()}`;
    setSelectedLayerId(id);

    if (obj.type === 'i-text' || obj.type === 'textbox') {
      setActiveTool('text');
      setTextProps(p => ({
        ...p,
        text: obj.text || '',
        color: obj.fill || '#ffffff',
        size: obj.fontSize || 48,
        font: obj.fontFamily || 'Arial',
        bold: obj.fontWeight === 'bold',
        italic: obj.fontStyle === 'italic',
        align: obj.textAlign || 'center',
        letterSpacing: (obj.charSpacing || 0) / 10,
        lineHeight: obj.lineHeight || 1.2,
      }));
    }

    const isBackground = obj === mainImageRef.current;
    const baseScaleX = isBackground ? (obj._originalScale || 1) : 1;
    const baseScaleY = isBackground ? (obj._originalScale || 1) : 1;

    setTransforms({
      scaleX: (obj.scaleX || 1) / (baseScaleX * (obj.flipX ? -1 : 1)),
      scaleY: (obj.scaleY || 1) / (baseScaleY * (obj.flipY ? -1 : 1)),
      rotation: obj.angle || 0,
      flipH: obj.flipX || false,
      flipV: obj.flipY || false,
      skewX: obj.skewX || 0,
      skewY: obj.skewY || 0,
    });
  }, []);

  // ── Apply filter/adjustments ──────────────────────────────────────────────
  const applyImageFilterToObj = useCallback((imgObj, filterId, adj) => {
    if (!imgObj || !window.fabric) return;
    const fabric = window.fabric;

    imgObj.filters = [];

    if (adj.brightness !== 100) {
      imgObj.filters.push(new fabric.Image.filters.Brightness({ brightness: (adj.brightness - 100) / 100 }));
    }
    if (adj.contrast !== 100) {
      imgObj.filters.push(new fabric.Image.filters.Contrast({ contrast: (adj.contrast - 100) / 100 }));
    }
    if (adj.saturation !== 100) {
      imgObj.filters.push(new fabric.Image.filters.Saturation({ saturation: (adj.saturation - 100) / 100 }));
    }
    if (adj.blur > 0) {
      imgObj.filters.push(new fabric.Image.filters.Blur({ blur: adj.blur / 20 }));
    }
    if (adj.hue !== 0) {
      imgObj.filters.push(new fabric.Image.filters.HueRotation({ rotation: adj.hue / 180 }));
    }

    const activeFilter = FILTERS.find(f => f.id === filterId);
    if (activeFilter && activeFilter.id !== 'original') {
      switch (activeFilter.id) {
        case 'bw': case 'noir':
          imgObj.filters.push(new fabric.Image.filters.Grayscale()); break;
        case 'vintage': case 'warm':
          imgObj.filters.push(new fabric.Image.filters.Sepia()); break;
        default: break;
      }
      if (['vibrant', 'chrome', 'contrast'].includes(activeFilter.id))
        imgObj.filters.push(new fabric.Image.filters.Contrast({ contrast: 0.3 }));
      if (['vibrant', 'chrome'].includes(activeFilter.id))
        imgObj.filters.push(new fabric.Image.filters.Saturation({ saturation: 0.5 }));
      if (activeFilter.id === 'cool')
        imgObj.filters.push(new fabric.Image.filters.HueRotation({ rotation: Math.PI }));
      if (activeFilter.id === 'noir') {
        imgObj.filters.push(new fabric.Image.filters.Brightness({ brightness: -0.3 }));
        imgObj.filters.push(new fabric.Image.filters.Contrast({ contrast: 0.5 }));
      }
      if (activeFilter.id === 'fade') {
        imgObj.filters.push(new fabric.Image.filters.Brightness({ brightness: 0.1 }));
        imgObj.filters.push(new fabric.Image.filters.Contrast({ contrast: -0.2 }));
      }
    }

    imgObj.applyFilters();
    if (fabricRef.current) fabricRef.current.renderAll();
  }, []);

  const updateAdjustments = useCallback((newAdj) => {
    setAdjustments(prev => {
      const updated = { ...prev, ...newAdj };
      adjustmentsRef.current = updated;
      const fc = fabricRef.current;
      if (!fc) return updated;

      const target = fc.getActiveObject() || mainImageRef.current;
      if (target && (target.type === 'image' || target.type === 'image-layer')) {
        applyImageFilterToObj(target, activeFilterIdRef.current, updated);
      }
      return updated;
    });
  }, [applyImageFilterToObj]);

  const updateTransforms = useCallback((newTrans) => {
    setTransforms(prev => {
      const updated = { ...prev, ...newTrans };
      const fc = fabricRef.current;
      if (!fc) return updated;

      const target = fc.getActiveObject() || mainImageRef.current;
      if (target) {
        const isBackground = target === mainImageRef.current;
        const baseScaleX = isBackground ? (target._originalScale || 1) : 1;
        const baseScaleY = isBackground ? (target._originalScale || 1) : 1;

        target.set({
          angle: updated.rotation,
          scaleX: baseScaleX * updated.scaleX * (updated.flipH ? -1 : 1),
          scaleY: baseScaleY * updated.scaleY * (updated.flipV ? -1 : 1),
          skewX: updated.skewX,
          skewY: updated.skewY,
          originX: 'center',
          originY: 'center',
        });
        fc.renderAll();
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    if (mainImageRef.current) {
      applyImageFilterToObj(mainImageRef.current, activeFilterId, adjustments);
    }
  }, [activeFilterId, adjustments, applyImageFilterToObj]);

  // ── History ──────────────────────────────────────────────────────────────────
  const saveHistory = useCallback(() => {
    if (!fabricRef.current) return;
    try {
      const json = fabricRef.current.toJSON(['data']);
      setHistory(prev => [...prev.slice(-49), { json, activeFilterId: activeFilterIdRef.current, adjustments: adjustmentsRef.current, transforms }]);
      setRedoStack([]);
    } catch (e) {}
  }, [transforms]);

  const restoreState = useCallback((state) => {
    if (!fabricRef.current || !state) return;
    setActiveFilterId(state.activeFilterId);
    setAdjustments(state.adjustments);
    setTransforms(state.transforms);
    activeFilterIdRef.current = state.activeFilterId;
    adjustmentsRef.current = state.adjustments;
    try {
      fabricRef.current.loadFromJSON(state.json, () => {
        fabricRef.current.renderAll();
        syncLayers();
        mainImageRef.current = fabricRef.current.getObjects().find(o => o.data?.id === 'main-image') || null;
        if (mainImageRef.current) applyImageFilterToObj(mainImageRef.current, state.activeFilterId, state.adjustments);
      });
    } catch (e) {}
  }, [syncLayers, applyImageFilterToObj]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const current = { json: fabricRef.current?.toJSON(['data']), activeFilterId: activeFilterIdRef.current, adjustments: adjustmentsRef.current, transforms };
    setRedoStack(prev => [...prev, current]);
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    restoreState(prev);
  }, [history, transforms, restoreState]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const current = { json: fabricRef.current?.toJSON(['data']), activeFilterId: activeFilterIdRef.current, adjustments: adjustmentsRef.current, transforms };
    setHistory(prev => [...prev, current]);
    const next = redoStack[redoStack.length - 1];
    setRedoStack(r => r.slice(0, -1));
    restoreState(next);
  }, [redoStack, transforms, restoreState]);

  // ── Add Text ─────────────────────────────────────────────────────────────────
  const handleAddText = useCallback(() => {
    if (!fabricRef.current || !window.fabric) return;
    saveHistory();
    const fabric = window.fabric;
    const fc = fabricRef.current;
    const id = `text-${Date.now()}`;
    const t = new fabric.IText(textProps.text, {
      left: fc.width / 2, top: fc.height / 2,
      originX: 'center', originY: 'center',
      fontSize: textProps.size,
      fill: textProps.color,
      fontFamily: textProps.font,
      fontWeight: textProps.bold ? 'bold' : 'normal',
      fontStyle: textProps.italic ? 'italic' : 'normal',
      textAlign: textProps.align,
      charSpacing: textProps.letterSpacing * 10,
      lineHeight: textProps.lineHeight,
      stroke: textProps.stroke ? textProps.strokeColor : null,
      strokeWidth: textProps.stroke ? textProps.strokeWidth : 0,
      shadow: textProps.shadow
        ? new fabric.Shadow({ color: textProps.shadowColor, blur: textProps.shadowBlur, offsetX: 2, offsetY: 2 })
        : null,
      backgroundColor: textProps.bgColor !== 'transparent' ? textProps.bgColor : '',
      padding: textProps.bgColor !== 'transparent' ? textProps.bgPadding : 0,
      data: { type: 'text', id, name: `Text: ${textProps.text.substring(0, 15)}` },
      selectable: true, editable: true,
    });
    fc.add(t);
    fc.setActiveObject(t);
    t.enterEditing();
    fc.renderAll();
    syncLayers();
  }, [textProps, saveHistory, syncLayers]);

  // ── Update selected text ──────────────────────────────────────────────────
  const updateSelectedText = useCallback((props) => {
    const fc = fabricRef.current;
    if (!fc) return;
    const obj = fc.getActiveObject();
    if (!obj || (obj.type !== 'i-text' && obj.type !== 'textbox')) return;
    const fabric = window.fabric;
    const updates = {};
    if (props.color !== undefined) updates.fill = props.color;
    if (props.size !== undefined) updates.fontSize = props.size;
    if (props.font !== undefined) updates.fontFamily = props.font;
    if (props.bold !== undefined) updates.fontWeight = props.bold ? 'bold' : 'normal';
    if (props.italic !== undefined) updates.fontStyle = props.italic ? 'italic' : 'normal';
    if (props.align !== undefined) updates.textAlign = props.align;
    if (props.letterSpacing !== undefined) updates.charSpacing = props.letterSpacing * 10;
    if (props.lineHeight !== undefined) updates.lineHeight = props.lineHeight;
    if (props.text !== undefined) updates.text = props.text;

    const useStroke = props.stroke !== undefined ? props.stroke : textProps.stroke;
    if (props.stroke !== undefined || props.strokeColor !== undefined || props.strokeWidth !== undefined) {
      updates.stroke = useStroke ? (props.strokeColor || textProps.strokeColor) : null;
      updates.strokeWidth = useStroke ? (props.strokeWidth || textProps.strokeWidth) : 0;
    }

    const useShadow = props.shadow !== undefined ? props.shadow : textProps.shadow;
    if (props.shadow !== undefined || props.shadowColor !== undefined || props.shadowBlur !== undefined) {
      updates.shadow = useShadow
        ? new fabric.Shadow({ color: props.shadowColor || textProps.shadowColor, blur: props.shadowBlur || textProps.shadowBlur, offsetX: 2, offsetY: 2 })
        : null;
    }

    if (props.bgColor !== undefined) {
      updates.backgroundColor = props.bgColor !== 'transparent' ? props.bgColor : '';
      updates.padding = props.bgColor !== 'transparent' ? (props.bgPadding || textProps.bgPadding) : 0;
    }

    obj.set(updates);
    fc.renderAll();
    syncLayers();
  }, [textProps, syncLayers]);

  // ── Crop ──────────────────────────────────────────────────────────────────────
  const startCrop = useCallback(() => {
    if (!fabricRef.current || !window.fabric || !mainImageRef.current) return;
    const fabric = window.fabric;
    const fc = fabricRef.current;
    const img = mainImageRef.current;
    const bounds = img.getBoundingRect();
    setIsCropping(true);

    const aspect = CROP_ASPECTS.find(a => a.id === cropAspect);
    let cW = bounds.width * 0.8;
    let cH = bounds.height * 0.8;
    if (aspect && aspect.w) { cH = cW * (aspect.h / aspect.w); }

    const rect = new fabric.Rect({
      left: bounds.left + (bounds.width - cW) / 2,
      top: bounds.top + (bounds.height - cH) / 2,
      width: cW, height: cH,
      fill: 'rgba(0,0,0,0.01)',
      stroke: '#5bf0a5', strokeWidth: 2,
      strokeDashArray: [6, 4],
      hasRotatingPoint: false,
      cornerColor: '#5bf0a5',
      cornerSize: 10,
      transparentCorners: false,
      data: { type: 'crop-rect', id: 'crop-rect' }
    });

    const overlay = new fabric.Rect({
      left: 0, top: 0,
      width: fc.width, height: fc.height,
      fill: 'rgba(0,0,0,0.5)',
      selectable: false, evented: false,
      data: { type: 'crop-overlay', id: 'crop-overlay' }
    });

    cropRectRef.current = rect;
    fc.add(overlay);
    fc.add(rect);
    fc.setActiveObject(rect);
    fc.renderAll();
  }, [cropAspect]);

  const applyCrop = useCallback(async () => {
    if (!fabricRef.current || !cropRectRef.current || !mainImageRef.current) return;
    saveHistory();
    const fc = fabricRef.current;
    const rect = cropRectRef.current;
    const { left, top, width, height, scaleX = 1, scaleY = 1 } = rect;
    const realW = Math.round(width * scaleX);
    const realH = Math.round(height * scaleY);

    const cropUI = fc.getObjects().filter(o => o.data?.type === 'crop-overlay' || o.data?.type === 'crop-rect');
    cropUI.forEach(o => fc.remove(o));
    cropRectRef.current = null;
    setIsCropping(false);
    fc.discardActiveObject();

    fc.renderAll();
    await new Promise(r => setTimeout(r, 60));

    const dataUrl = fc.toDataURL({ left, top, width: realW, height: realH, format: 'png', multiplier: 1 });

    const layersToClear = fc.getObjects().filter(o => o.data?.id !== 'main-image');
    layersToClear.forEach(o => fc.remove(o));

    setImageSrc(dataUrl);
    setActiveFilterId('original');
    activeFilterIdRef.current = 'original';
    const defaultAdj = { brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0, opacity: 100 };
    setAdjustments(defaultAdj);
    adjustmentsRef.current = defaultAdj;
    setTransforms({ scaleX: 1, scaleY: 1, rotation: 0, flipH: false, flipV: false, skewX: 0, skewY: 0 });

    fc.renderAll();
    syncLayers();
  }, [saveHistory, setImageSrc, syncLayers]);

  const cancelCrop = useCallback(() => {
    if (!fabricRef.current) return;
    const fc = fabricRef.current;
    const toRemove = fc.getObjects().filter(o => o.data?.type === 'crop-overlay' || o.data?.type === 'crop-rect');
    toRemove.forEach(o => fc.remove(o));
    cropRectRef.current = null;
    fc.renderAll();
    setIsCropping(false);
  }, []);

  // ── Layer ops ────────────────────────────────────────────────────────────────
  const moveLayerUp = useCallback((obj) => {
    if (!fabricRef.current) return;
    fabricRef.current.bringForward(obj);
    fabricRef.current.renderAll();
    syncLayers();
  }, [syncLayers]);

  const moveLayerDown = useCallback((obj) => {
    if (!fabricRef.current) return;
    fabricRef.current.sendBackwards(obj);
    fabricRef.current.renderAll();
    syncLayers();
  }, [syncLayers]);

  const deleteLayer = useCallback((obj) => {
    if (!fabricRef.current) return;
    saveHistory();
    fabricRef.current.remove(obj);
    fabricRef.current.renderAll();
    syncLayers();
  }, [syncLayers, saveHistory]);

  const toggleLayerVisibility = useCallback((obj) => {
    if (!fabricRef.current) return;
    const newVisible = obj.visible === false ? true : false;
    obj.set({ visible: !obj.visible, data: { ...obj.data, hidden: newVisible } });
    fabricRef.current.renderAll();
    syncLayers();
  }, [syncLayers]);

  const selectLayer = useCallback((obj) => {
    if (!fabricRef.current) return;
    fabricRef.current.setActiveObject(obj);
    fabricRef.current.renderAll();
  }, []);

  // ── File Handlers ────────────────────────────────────────────────────────────
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith('image/')) {
      const r = new FileReader();
      r.onload = ev => setImageSrc(ev.target.result);
      r.readAsDataURL(f);
    }
  }, []);

  // ── Download Modal Open ──────────────────────────────────────────────────────
  const handleDownload = useCallback(() => {
    if (!fabricRef.current) return;
    const fc = fabricRef.current;
    
    let baseW = fc.width;
    let baseH = fc.height;
    
    if (mainImageRef.current) {
      const rect = mainImageRef.current.getBoundingRect();
      const scale = mainImageRef.current._originalScale || 1;
      baseW = rect.width / scale;
      baseH = rect.height / scale;
    }

    setDownloadConfig(prev => ({
      ...prev,
      width: Math.round(baseW),
      height: Math.round(baseH),
    }));
    setShowDownloadModal(true);
  }, []);


  // ── FIXED: performDownload ────────────────────────────────────────────────────
  const performDownload = useCallback(async () => {
    if (!fabricRef.current) return;

    const fc = fabricRef.current;
    const { format, width: targetWidth, height: targetHeight, quality, filename } = downloadConfig;

    // Step 1: Deselect all objects so handles don't appear in export
    fc.discardActiveObject();
    fc.renderAll();

    // Step 2: Wait for canvas to fully render
    await new Promise(r => setTimeout(r, 150));

    // Step 3: Get the raw canvas element (lower-level access)
    const fabricCanvas = fc.getElement(); // This is the actual HTMLCanvasElement

    if (!fabricCanvas) {
      alert('Canvas not available for export.');
      return;
    }

    // Step 4: Create an offscreen canvas at target resolution
    const currentW = fc.width;
    const currentH = fc.height;

    // Calculate crop to just the image, removing editor background
    let sx = 0, sy = 0, sWidth = currentW, sHeight = currentH;
    if (mainImageRef.current) {
      const rect = mainImageRef.current.getBoundingRect();
      sx = Math.max(0, rect.left);
      sy = Math.max(0, rect.top);
      sWidth = Math.min(currentW - sx, rect.width);
      sHeight = Math.min(currentH - sy, rect.height);
    }

    // Calculate scale to fit target dimensions while maintaining aspect ratio
    const scaleX = targetWidth / sWidth;
    const scaleY = targetHeight / sHeight;
    const scale = Math.min(scaleX, scaleY); // maintain aspect ratio

    const exportW = Math.round(sWidth * scale);
    const exportH = Math.round(sHeight * scale);

    const offscreen = document.createElement('canvas');
    offscreen.width = exportW;
    offscreen.height = exportH;
    const ctx = offscreen.getContext('2d');

    // Fill with canvas background color
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, exportW, exportH);

    // Draw the specific cropped region of the fabric canvas
    ctx.drawImage(fabricCanvas, sx, sy, sWidth, sHeight, 0, 0, exportW, exportH);


    // Step 5: Convert to dataURL with proper format
    let mimeType, ext;
    switch (format) {
      case 'jpg': mimeType = 'image/jpeg'; ext = 'jpg'; break;
      case 'webp': mimeType = 'image/webp'; ext = 'webp'; break;
      default: mimeType = 'image/png'; ext = 'png';
    }

    const qualityVal = format === 'png' ? undefined : quality;
    const dataUrl = offscreen.toDataURL(mimeType, qualityVal);

    // Step 6: Validate output
    if (!dataUrl || dataUrl === 'data:,' || dataUrl.length < 200) {
      // Last resort: try fabric's own toDataURL
      try {
        const fallback = fc.toDataURL({
          format: format === 'jpg' ? 'jpeg' : format,
          quality: qualityVal || 0.9,
          multiplier: scale,
          enableRetinaScaling: false,
        });
        if (fallback && fallback.length > 200) {
          await triggerDownload(fallback, filename, ext);
          setShowDownloadModal(false);
          return;
        }
      } catch (e) { console.error(e); }
      alert('Export failed. Please try again.');
      return;
    }

    // Step 7: Trigger download
    await triggerDownload(dataUrl, filename, ext);
    setShowDownloadModal(false);
  }, [downloadConfig, triggerDownload]);

  // ── Done Handler ─────────────────────────────────────────────────────────────
  const handleDone = useCallback(async () => {
    if (!fabricRef.current) return;
    const fc = fabricRef.current;
    fc.discardActiveObject();
    fc.renderAll();

    await new Promise(r => setTimeout(r, 100));

    // Use offscreen canvas for "Done" preview too
    const fabricCanvas = fc.getElement();
    
    // Crop to image
    let sx = 0, sy = 0, sWidth = fc.width, sHeight = fc.height;
    if (mainImageRef.current) {
      const rect = mainImageRef.current.getBoundingRect();
      sx = Math.max(0, rect.left);
      sy = Math.max(0, rect.top);
      sWidth = Math.min(fc.width - sx, rect.width);
      sHeight = Math.min(fc.height - sy, rect.height);
    }
    
    const offscreen = document.createElement('canvas');
    offscreen.width = sWidth > 0 ? sWidth * 2 : fc.width * 2;
    offscreen.height = sHeight > 0 ? sHeight * 2 : fc.height * 2;
    const ctx = offscreen.getContext('2d');
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);
    
    if (sWidth > 0 && sHeight > 0) {
      ctx.drawImage(fabricCanvas, sx, sy, sWidth, sHeight, 0, 0, offscreen.width, offscreen.height);
    } else {
      ctx.drawImage(fabricCanvas, 0, 0, offscreen.width, offscreen.height);
    }
    
    const dataUrl = offscreen.toDataURL('image/png');

    setDoneImageUrl(dataUrl);

    setDone(true);
  }, []);

  const handleUploadAsset = useCallback((e) => {
    const file = e.target.files[0];
    if (!file || !fabricRef.current || !window.fabric) return;
    
    saveHistory();
    const fabric = window.fabric;
    const fc = fabricRef.current;
    
    const reader = new FileReader();
    reader.onload = (f) => {
      const data = f.target.result;
      fabric.Image.fromURL(data, (img) => {
        const W = fc.width;
        const H = fc.height;
        
        // Scale to a reasonable size (30% of canvas)
        const scale = (W * 0.3) / img.width;
        
        img.set({
          left: W / 2,
          top: H / 2,
          originX: 'center',
          originY: 'center',
          scaleX: scale,
          scaleY: scale,
          selectable: true,
          data: { type: 'asset', id: `asset-${Date.now()}`, name: 'Uploaded Asset' }
        });
        
        fc.add(img);
        fc.setActiveObject(img);
        fc.renderAll();
        syncLayers();
        toast.success("Asset added!");
      }, { crossOrigin: 'anonymous' });
    };
    reader.readAsDataURL(file);
  }, [saveHistory, syncLayers]);

  // ── Render ───────────────────────────────────────────────────────────────────
  // ── Render ───────────────────────────────────────────────────────────────────




  return (
    <div style={{
      width: '100%', height: '100vh', background: THEME.bg, color: THEME.text,
      display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      {/* ── TOP BAR ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {imageSrc && (
          <motion.div 
            initial={{ y: -64, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -64, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}

        style={{
          height: 64, background: THEME.glass, borderBottom: `1px solid ${THEME.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', flexShrink: 0,
          backdropFilter: 'blur(20px)', zIndex: 100,
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: THEME.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 20px ${THEME.primary}66`
            }}
          >
            <FaImage size={18} color="#fff" />
          </motion.div>
          <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
            <span style={{ color: THEME.secondary }}>Ad</span>Genie<span style={{ color: THEME.primary }}>.</span>
            <span style={{ fontSize: 11, color: THEME.textMuted, marginLeft: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Editor</span>
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Zoom Controls */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: 4, borderRadius: 12, border: `1px solid ${THEME.border}` }}>
            <div style={{ padding: '0 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <motion.button
                whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (!fabricRef.current) return;
                  let zoom = fabricRef.current.getZoom() / 1.1;
                  if (zoom < 0.01) zoom = 0.01;
                  fabricRef.current.zoomToPoint({ x: fabricRef.current.width / 2, y: fabricRef.current.height / 2 }, zoom);
                  setZoomLevel(Math.round(zoom * 100));
                }}
                style={{ background: 'none', border: 'none', color: THEME.textMuted, cursor: 'pointer', display: 'flex' }}
              ><FaMinus size={10} /></motion.button>

              <span style={{ fontSize: 11, fontWeight: 800, color: THEME.primary, width: 35, textAlign: 'center' }}>{zoomLevel}%</span>

              <motion.button
                whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (!fabricRef.current) return;
                  let zoom = fabricRef.current.getZoom() * 1.1;
                  if (zoom > 20) zoom = 20;
                  fabricRef.current.zoomToPoint({ x: fabricRef.current.width / 2, y: fabricRef.current.height / 2 }, zoom);
                  setZoomLevel(Math.round(zoom * 100));
                }}
                style={{ background: 'none', border: 'none', color: THEME.textMuted, cursor: 'pointer', display: 'flex' }}
              ><FaPlus size={10} /></motion.button>

              <div style={{ width: 1, height: 16, background: THEME.border, margin: '0 4px' }} />

              <motion.button 
                whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (!fabricRef.current) return;
                  fabricRef.current.setZoom(1);
                  fabricRef.current.setViewportTransform([1, 0, 0, 1, 0, 0]);
                  setZoomLevel(100);
                  if (mainImageRef.current) {
                    mainImageRef.current.set({ left: fabricRef.current.width / 2, top: fabricRef.current.height / 2 });
                    fabricRef.current.renderAll();
                  }
                }}
                style={{ background: 'none', border: 'none', color: THEME.textMuted, cursor: 'pointer', fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}
              >Reset</motion.button>
            </div>
          </div>

          {/* Grouping Controls */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: 4, borderRadius: 12, border: `1px solid ${THEME.border}` }}>
            <div style={{ padding: '0 8px', display: 'flex', alignItems: 'center', gap: 4 }}>
              <motion.button
                whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.9 }}
                onClick={handleGroup}
                style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: 'transparent', color: THEME.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                title="Group Selected (G)"
              ><FaObjectGroup size={14} /></motion.button>
              <motion.button
                whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.9 }}
                onClick={handleUngroup}
                style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: 'transparent', color: THEME.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                title="Ungroup (U)"
              ><FaObjectUngroup size={14} /></motion.button>
            </div>
          </div>

          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: 4, borderRadius: 12, border: `1px solid ${THEME.border}` }}>
            <motion.button 
              whileHover={{ background: 'rgba(255,255,255,0.08)' }}
              whileTap={{ scale: 0.9 }}
              onClick={handleUndo} 
              disabled={history.length === 0}
              style={{
                width: 36, height: 36, borderRadius: 8, border: 'none',
                background: 'transparent', color: history.length === 0 ? 'rgba(255,255,255,0.05)' : '#fff',
                cursor: history.length === 0 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s'
              }}
            ><FaUndo size={14} /></motion.button>
            <motion.button 
              whileHover={{ background: 'rgba(255,255,255,0.08)' }}
              whileTap={{ scale: 0.9 }}
              onClick={handleRedo} 
              disabled={redoStack.length === 0}
              style={{
                width: 36, height: 36, borderRadius: 8, border: 'none',
                background: 'transparent', color: redoStack.length === 0 ? 'rgba(255,255,255,0.05)' : '#fff',
                cursor: redoStack.length === 0 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s'
              }}
            ><FaRedo size={14} /></motion.button>
          </div>
          <div style={{ width: 1, height: 24, background: THEME.border, margin: '0 4px' }} />
          <motion.button 
            whileHover={{ background: 'rgba(255,255,255,0.08)', scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownload}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
              borderRadius: 12, border: `1px solid ${THEME.border}`,
              background: 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700,
            }}
          ><FaDownload size={14} /> Export</motion.button>
          <motion.button 
            whileHover={{ scale: 1.02, boxShadow: `0 8px 25px ${THEME.primary}66` }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDone}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 28px',
              borderRadius: 20, border: 'none',
              background: THEME.accent, color: '#000',
              cursor: 'pointer', fontSize: 13, fontWeight: 800,
              boxShadow: `0 4px 15px ${THEME.primary}44`,
            }}
          ><FaCheck size={14} /> Finish</motion.button>

          <div style={{ width: 1, height: 24, background: THEME.border, margin: '0 4px' }} />
          
          <motion.button 
            whileHover={{ background: 'rgba(255,255,255,0.08)' }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsSidebarVisible(!isSidebarVisible)}
            style={{
              width: 44, height: 44, borderRadius: 12, border: 'none',
              background: isSidebarVisible ? `${THEME.primary}15` : 'transparent', 
              color: isSidebarVisible ? THEME.primary : '#fff',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: isSidebarVisible ? `0 0 20px ${THEME.primary}22` : 'none',
            }}
            title={isSidebarVisible ? "Hide Sidebar" : "Show Sidebar"}
          >
            {isSidebarVisible ? <FaExpand size={16} /> : <FaArrowsAlt size={16} />}
          </motion.button>
        </div>
      </motion.div>
        )}
      </AnimatePresence>




      {/* ── MAIN AREA ────────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0, gap: 0, overflow: 'hidden' }}>

        {/* Left sidebar: tool tabs */}
        <AnimatePresence>
          {imageSrc && (
            <motion.div 
              initial={{ x: -72, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -72, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}

          style={{
            width: 72, background: THEME.bg, borderRight: 'none',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '24px 0', gap: 12, flexShrink: 0,
          }}
        >
          {TOOLS.map(tool => {
            const ToolIcon = tool.icon;
            return (
              <motion.button 
                key={tool.id} 
                onClick={() => setActiveTool(tool.id)} 
                title={tool.label}
                whileHover={{ 
                  scale: 1.05, 
                  background: activeTool === tool.id ? THEME.accent : 'rgba(255,255,255,0.08)',
                  filter: activeTool === tool.id ? 'brightness(1.1)' : 'none'
                }}
                whileTap={{ scale: 0.95 }}
                style={{
                  width: 56, height: 56, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 4,
                  borderRadius: 20, border: 'none',
                  background: activeTool === tool.id ? THEME.accent : 'transparent',
                  color: activeTool === tool.id ? '#000' : THEME.textMuted,
                  cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: activeTool === tool.id ? `0 10px 20px ${THEME.primary}33` : 'none',
                }}
              >
                <ToolIcon size={18} />
                <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.02em', textTransform: 'uppercase' }}>{tool.label}</span>
              </motion.button>
            );
          })}
        </motion.div>
          )}
        </AnimatePresence>



        {/* Canvas area */}
        <div
          ref={canvasContainerRef}
          style={{
            flex: 1, position: 'relative', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            background: THEME.bg,
            overflow: 'hidden',
            margin: '20px 20px 20px 20px',
            borderRadius: 32,
            boxSizing: 'border-box',
            border: 'none',
          }}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
        >
          {/* Subtle background glow - Landing page style */}
          <div style={{
            position: 'absolute', width: '80%', height: '80%',
            background: `radial-gradient(circle, ${THEME.primary} 0%, transparent 70%)`,
            filter: 'blur(100px)', pointerEvents: 'none', opacity: 0.05
          }} />
          <div style={{
            position: 'absolute', top: '10%', right: '10%', width: '40%', height: '40%',
            background: `radial-gradient(circle, ${THEME.primary} 0%, transparent 70%)`,
            filter: 'blur(80px)', pointerEvents: 'none', opacity: 0.03
          }} />

          <div style={{
            position: 'relative', borderRadius: 24, overflow: 'hidden',
            boxShadow: `0 0 0 1px ${THEME.border}, 0 60px 120px rgba(0,0,0,0.8)`,
            background: `repeating-conic-gradient(#1c1e2d 0% 25%, #11131e 0% 50%) 0 0 / 20px 20px`,
          }}>
            <canvas ref={canvasElRef} style={{ display: 'block' }} />
          </div>

          {!isReady && (
            <div style={{
              position: 'absolute', inset: 0, display: 'flex',
              flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                border: '3px solid rgba(91,240,165,0.2)',
                borderTopColor: '#5bf0a5',
                animation: 'spin 0.8s linear infinite',
              }} />
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>Initializing canvas…</span>
            </div>
          )}

          {!imageSrc && isReady && (
            <motion.label 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                position: 'absolute', inset: 0, display: 'flex',
                flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', zIndex: 10
              }}
            >
              <motion.div 
                whileHover={{ scale: 1.02, borderColor: THEME.primary }}
                style={{
                  padding: '60px 80px', borderRadius: 32,
                  border: `2px dashed ${THEME.border}`,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
                  background: THEME.glass, backdropFilter: 'blur(12px)',
                  boxShadow: THEME.shadow,
                  textAlign: 'center'
                }}
              >
                <div style={{
                  width: 80, height: 80, borderRadius: 24, background: THEME.accent,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 10px 30px ${THEME.primary}44`, marginBottom: 8
                }}>
                  <FaImage size={32} color="#000" />
                </div>
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: '0 0 8px' }}>Unleash Creativity</h3>
                  <p style={{ fontSize: 14, color: THEME.textMuted, margin: 0 }}>Drop an image here or click to browse</p>
                </div>
                <div style={{ 
                  marginTop: 12, padding: '8px 16px', borderRadius: 12, 
                  background: 'rgba(255,255,255,0.05)', fontSize: 11, 
                  color: THEME.primary, fontWeight: 700, textTransform: 'uppercase',
                  letterSpacing: '0.1em'
                }}>
                  Supports JPG, PNG, WEBP
                </div>
              </motion.div>
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => {
                const f = e.target.files?.[0];
                if (f) { const r = new FileReader(); r.onload = ev => setImageSrc(ev.target.result); r.readAsDataURL(f); }
              }} />
            </motion.label>
          )}


          {isCropping && (
            <motion.div 
              initial={{ y: 50, opacity: 0, x: '-50%' }}
              animate={{ y: 0, opacity: 1, x: '-50%' }}
              style={{
                position: 'absolute', bottom: 30, left: '50%',
                display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px',
                borderRadius: 20, background: THEME.glass,
                border: `1px solid ${THEME.primary}44`, backdropFilter: 'blur(20px)',
                boxShadow: THEME.shadow, zIndex: 1000,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: THEME.primary, animation: 'pulse 1.5s infinite' }} />
                <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Crop Mode</span>
              </div>
              <div style={{ width: 1, height: 20, background: THEME.border }} />
              <motion.button 
                whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.95 }}
                onClick={cancelCrop} 
                style={{
                  fontSize: 13, fontWeight: 700, padding: '8px 16px', borderRadius: 10,
                  border: `1px solid ${THEME.border}`, background: 'rgba(255,255,255,0.03)',
                  color: THEME.textMuted, cursor: 'pointer',
                }}
              >Cancel</motion.button>
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: `0 4px 15px ${THEME.primary}44` }}
                whileTap={{ scale: 0.95 }}
                onClick={applyCrop} 
                style={{
                  fontSize: 13, fontWeight: 800, padding: '8px 20px', borderRadius: 10,
                  border: 'none', background: THEME.accent,
                  color: '#000', cursor: 'pointer',
                }}
              >Apply Selection</motion.button>
            </motion.div>
          )}

        </div>

        {/* Right sidebar: panels */}
        <AnimatePresence>
          {imageSrc && isSidebarVisible && (
            <motion.div 

              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={{
                width: 320, background: THEME.bg, border: `1px solid ${THEME.border}`,
                display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden',
                boxShadow: '-10px 0 30px rgba(0,0,0,0.3)',
                borderRadius: '32px 0 0 32px', 
                margin: '20px 20px 20px 0',
              }}
            >
              <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${THEME.border} transparent` }}>
                <div style={{ padding: 30, width: 320, boxSizing: 'border-box' }}>
                  <AnimatePresence mode="wait">
                    {activeTool === 'filter' && (
                      <motion.div
                    key="filter"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PanelTitle>Filters</PanelTitle>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                      {FILTERS.map(f => (
                        <FilterThumbnail
                          key={f.id} filter={f} imageSrc={imageSrc}
                          isActive={activeFilterId === f.id}
                          onClick={() => { saveHistory(); setActiveFilterId(f.id); activeFilterIdRef.current = f.id; }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTool === 'adjust' && (
                  <motion.div
                    key="adjust"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PanelTitle>Adjustments</PanelTitle>
                    <Slider label="Brightness" value={adjustments.brightness} min={0} max={200}
                      onChange={v => updateAdjustments({ brightness: v })} unit="%" />
                    <Slider label="Contrast" value={adjustments.contrast} min={0} max={200}
                      onChange={v => updateAdjustments({ contrast: v })} unit="%" />
                    <Slider label="Saturation" value={adjustments.saturation} min={0} max={200}
                      onChange={v => updateAdjustments({ saturation: v })} unit="%" />
                    <Slider label="Blur" value={adjustments.blur} min={0} max={20}
                      onChange={v => updateAdjustments({ blur: v })} unit="px" />
                    <Slider label="Hue Rotation" value={adjustments.hue} min={-180} max={180}
                      onChange={v => updateAdjustments({ hue: v })} unit="°" />
                    <Slider label="Opacity" value={adjustments.opacity} min={0} max={100}
                      onChange={v => {
                        updateAdjustments({ opacity: v });
                        const fc = fabricRef.current;
                        const target = fc?.getActiveObject() || mainImageRef.current;
                        if (target) { target.set({ opacity: v / 100 }); fc?.renderAll(); }
                      }} unit="%" />
                    <motion.button 
                      whileHover={{ background: 'rgba(255,255,255,0.08)', color: '#fff' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        const defaultAdj = { brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0, opacity: 100 };
                        setAdjustments(defaultAdj);
                        adjustmentsRef.current = defaultAdj;
                        const fc = fabricRef.current;
                        const target = fc?.getActiveObject() || mainImageRef.current;
                        if (target && (target.type === 'image' || target.type === 'image-layer')) applyImageFilterToObj(target, 'original', defaultAdj);
                      }}
                      style={{
                        width: '100%', padding: '12px 0', fontSize: 13, borderRadius: 16, marginTop: 12,
                        border: '1px solid rgba(255,255,255,0.08)', background: '#1a1a1a',
                        color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontWeight: 700
                      }}
                    >Reset All</motion.button>
                  </motion.div>
                )}

                {activeTool === 'text' && (
                  <motion.div
                    key="text"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PanelTitle>Typography</PanelTitle>
                    <div style={{ marginBottom: 20 }}>
                      <SectionLabel>Label / Content</SectionLabel>
                      <textarea
                        value={textProps.text}
                        onChange={e => {
                          const val = e.target.value;
                          setTextProps(p => ({ ...p, text: val }));
                          updateSelectedText({ text: val });
                        }}
                        style={{
                          width: '100%', background: THEME.surface, border: `1px solid ${THEME.border}`,
                          borderRadius: 12, padding: 12, color: '#fff', fontSize: 14, minHeight: 80, resize: 'none',
                          outline: 'none', transition: 'all 0.2s', boxSizing: 'border-box', borderBottom: `2px solid ${THEME.primary}`
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                      <div>
                        <SectionLabel>Font family</SectionLabel>
                        <select
                          value={textProps.font}
                          onChange={e => {
                            const val = e.target.value;
                            setTextProps(p => ({ ...p, font: val }));
                            updateSelectedText({ font: val });
                          }}
                          style={{
                            width: '100%', background: THEME.surface, border: `1px solid ${THEME.border}`,
                            borderRadius: 10, padding: '10px 8px', color: '#fff', fontSize: 12, outline: 'none'
                          }}
                        >
                          {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                      </div>
                      <div>
                        <SectionLabel>Text Color</SectionLabel>
                        <div style={{
                          display: 'flex', gap: 8, alignItems: 'center', background: THEME.surface,
                          padding: '6px 10px', borderRadius: 10, border: `1px solid ${THEME.border}`
                        }}>
                          <input
                            type="color" value={textProps.color}
                            onChange={e => {
                              const val = e.target.value;
                              setTextProps(p => ({ ...p, color: val }));
                              updateSelectedText({ color: val });
                            }}
                            style={{ width: 24, height: 24, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                          />
                          <span style={{ fontSize: 11, fontFamily: 'monospace', color: THEME.textMuted, fontWeight: 700 }}>{textProps.color.toUpperCase()}</span>
                        </div>
                      </div>
                    </div>

                    <Slider label="Font Size" value={textProps.size} min={8} max={200}
                      onChange={v => { setTextProps(p => ({ ...p, size: v })); updateSelectedText({ size: v }); }} unit="px" />

                    <div style={{ display: 'flex', gap: 6, marginBottom: 20, background: THEME.surface, padding: 4, borderRadius: 12 }}>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => { const val = !textProps.bold; setTextProps(p => ({ ...p, bold: val })); updateSelectedText({ bold: val }); }}
                        style={{
                          flex: 1, height: 36, borderRadius: 8, border: 'none',
                          background: textProps.bold ? THEME.primary : 'transparent',
                          color: textProps.bold ? '#000' : THEME.textMuted, cursor: 'pointer', transition: 'all 0.2s',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}
                      ><FaBold size={14} /></motion.button>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => { const val = !textProps.italic; setTextProps(p => ({ ...p, italic: val })); updateSelectedText({ italic: val }); }}
                        style={{
                          flex: 1, height: 36, borderRadius: 8, border: 'none',
                          background: textProps.italic ? THEME.primary : 'transparent',
                          color: textProps.italic ? '#000' : THEME.textMuted, cursor: 'pointer', transition: 'all 0.2s',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}
                      ><FaItalic size={14} /></motion.button>
                      <div style={{ width: 1, height: 20, background: THEME.border, margin: '8px 4px' }} />
                      {[
                        { id: 'left', icon: FaAlignLeft },
                        { id: 'center', icon: FaAlignCenter },
                        { id: 'right', icon: FaAlignRight }
                      ].map(a => (
                        <motion.button
                          key={a.id}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => { setTextProps(p => ({ ...p, align: a.id })); updateSelectedText({ align: a.id }); }}
                          style={{
                            flex: 1, height: 36, borderRadius: 8, border: 'none',
                            background: textProps.align === a.id ? THEME.primary : 'transparent',
                            color: textProps.align === a.id ? '#000' : THEME.textMuted, cursor: 'pointer', transition: 'all 0.2s',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}
                        ><a.icon size={14} /></motion.button>
                      ))}
                    </div>

                    <Divider />

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <SectionLabel>Outline Stroke</SectionLabel>
                      <Toggle value={textProps.stroke} onChange={v => { setTextProps(p => ({ ...p, stroke: v })); updateSelectedText({ stroke: v }); }} />
                    </div>
                    {textProps.stroke && (
                      <div style={{ padding: '4px 12px 16px', borderLeft: `2px solid ${THEME.primary}`, marginBottom: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                          <input type="color" value={textProps.strokeColor} onChange={e => { const v = e.target.value; setTextProps(p => ({ ...p, strokeColor: v })); updateSelectedText({ strokeColor: v }); }} style={{ width: 32, height: 32, border: 'none', background: 'transparent', cursor: 'pointer' }} />
                          <Slider label="Stroke Width" value={textProps.strokeWidth} min={1} max={10} onChange={v => { setTextProps(p => ({ ...p, strokeWidth: v })); updateSelectedText({ strokeWidth: v }); }} />
                        </div>
                      </div>
                    )}


                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                      <SectionLabel>Fill Background</SectionLabel>
                      <select
                        value={textProps.bgColor}
                        onChange={e => { const v = e.target.value; setTextProps(p => ({ ...p, bgColor: v })); updateSelectedText({ bgColor: v }); }}
                        style={{ background: THEME.surface, border: `1px solid ${THEME.border}`, borderRadius: 10, color: '#fff', fontSize: 11, padding: '4px 10px', outline: 'none' }}
                      >
                        <option value="transparent">None</option>
                        <option value="#000000">Black</option>
                        <option value="#ffffff">White</option>
                        <option value="#ff0000">Red</option>
                        <option value={THEME.primary}>Genie Green</option>
                        <option value="#a855f7">Purple</option>
                      </select>
                    </div>

                    <motion.button 
                      whileHover={{ transform: 'translateY(-2px)', boxShadow: `0 10px 20px ${THEME.primary}33` }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleAddText}
                      style={{
                        width: '100%', padding: '14px 0', borderRadius: 16, border: 'none',
                        background: THEME.accent, color: '#000',
                        fontSize: 14, fontWeight: 900, cursor: 'pointer', marginTop: 12,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                      }}
                    >
                      <FaPlus size={14} /> Insert New Text
                    </motion.button>
                  </motion.div>
                )}

                {activeTool === 'crop' && (
                  <motion.div
                    key="crop"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PanelTitle>Perfect Crop</PanelTitle>
                    <SectionLabel>Select Preset Aspect</SectionLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
                      {CROP_ASPECTS.map(a => (
                        <motion.button
                          key={a.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setCropAspect(a.id)}
                          style={{
                            padding: '12px 0', borderRadius: 14, border: '1px solid',
                            borderColor: cropAspect === a.id ? THEME.primary : THEME.border,
                            background: cropAspect === a.id ? `${THEME.primary}15` : THEME.surface,
                            color: cropAspect === a.id ? THEME.primary : THEME.textMuted,
                            fontSize: 12, fontWeight: 800, cursor: 'pointer',
                            boxShadow: cropAspect === a.id ? `0 0 15px ${THEME.primary}22` : 'none',
                          }}
                        >{a.label}</motion.button>
                      ))}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02, boxShadow: isCropping ? 'none' : `0 10px 25px ${THEME.primary}44` }}
                      whileTap={{ scale: 0.98 }}
                      onClick={startCrop}
                      disabled={isCropping || !imageSrc}
                      style={{
                        width: '100%', padding: '16px 0', borderRadius: 16, border: 'none',
                        background: isCropping || !imageSrc ? 'rgba(255,255,255,0.03)' : THEME.accent,
                        color: isCropping || !imageSrc ? 'rgba(255,255,255,0.1)' : '#000',
                        fontSize: 15, fontWeight: 900, cursor: isCropping || !imageSrc ? 'default' : 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                      }}
                    >
                      <FaCrop size={18} /> {isCropping ? 'Cropping Active' : 'Initialize Crop'}
                    </motion.button>
                  </motion.div>
                )}

                {activeTool === 'transform' && (
                  <motion.div
                    key="transform"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PanelTitle>Spatial Modify</PanelTitle>
                    
                    <SectionLabel>Reflections & Orientation</SectionLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                      <motion.button
                        whileHover={{ scale: 1.05, background: 'rgba(91,240,165,0.1)', borderColor: THEME.primary }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateTransforms({ flipH: !transforms.flipH })}
                        style={{
                          height: 50, borderRadius: 16, border: '1px solid',
                          borderColor: transforms.flipH ? THEME.primary : THEME.border,
                          background: transforms.flipH ? `${THEME.primary}15` : THEME.surface,
                          color: transforms.flipH ? THEME.primary : '#fff',
                          fontSize: 12, fontWeight: 800, cursor: 'pointer',
                          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                      >
                        <MdOutlineFlip size={18} />
                        <span>Flip H</span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05, background: 'rgba(91,240,165,0.1)', borderColor: THEME.primary }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateTransforms({ flipV: !transforms.flipV })}
                        style={{
                          height: 50, borderRadius: 16, border: '1px solid',
                          borderColor: transforms.flipV ? THEME.primary : THEME.border,
                          background: transforms.flipV ? `${THEME.primary}15` : THEME.surface,
                          color: transforms.flipV ? THEME.primary : '#fff',
                          fontSize: 12, fontWeight: 800, cursor: 'pointer',
                          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                      >
                        <MdOutlineFlip size={18} style={{ transform: 'rotate(90deg)' }} />
                        <span>Flip V</span>
                      </motion.button>
                    </div>

                    <Divider />
                    
                    <Slider label="Rotation Degree" value={transforms.rotation} min={0} max={360}
                      onChange={v => updateTransforms({ rotation: v })} unit="°" />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                      <Slider label="Scale X" value={transforms.scaleX} min={0.1} max={3} step={0.1}
                        onChange={v => updateTransforms({ scaleX: v })} unit="x" />
                      <Slider label="Scale Y" value={transforms.scaleY} min={0.1} max={3} step={0.1}
                        onChange={v => updateTransforms({ scaleY: v })} unit="x" />
                    </div>

                    <SectionLabel>Skew Distort</SectionLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <Slider label="Skew X" value={transforms.skewX} min={-40} max={40}
                        onChange={v => updateTransforms({ skewX: v })} unit="°" />
                      <Slider label="Skew Y" value={transforms.skewY} min={-40} max={40}
                        onChange={v => updateTransforms({ skewY: v })} unit="°" />
                    </div>
                  </motion.div>
                )}

                {activeTool === 'layers' && (
                  <motion.div
                    key="layers"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PanelTitle>Composition Layers ({layers.length})</PanelTitle>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[...layers].reverse().map((layer) => {
                        const LayerIcon = layer.type === 'image' ? FaImage : (layer.type === 'i-text' || layer.type === 'textbox' ? FaMagic : FaLayerGroup);
                        return (
                          <motion.div
                            key={layer.id}
                            whileHover={{ x: 4 }}
                            onClick={() => selectLayer(layer.object)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                              borderRadius: 16, background: selectedLayerId === layer.id ? `${THEME.primary}15` : THEME.surface,
                              border: `1px solid ${selectedLayerId === layer.id ? THEME.primary : THEME.border}`,
                              cursor: 'pointer', transition: 'all 0.2s',
                              boxShadow: selectedLayerId === layer.id ? `0 4px 15px rgba(0,0,0,0.2)` : 'none',
                            }}
                          >
                            <div style={{
                              width: 32, height: 32, borderRadius: 10, background: THEME.panel,
                              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                              color: selectedLayerId === layer.id ? THEME.primary : THEME.textMuted,
                              border: `1px solid ${selectedLayerId === layer.id ? THEME.primary + '44' : 'transparent'}`
                            }}>
                              <LayerIcon size={14} />
                            </div>
                            <span style={{
                              flex: 1, fontSize: 13, fontWeight: 700, color: layer.visible ? (selectedLayerId === layer.id ? THEME.primary : '#fff') : THEME.textMuted,
                              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                            }}>{layer.name}</span>

                            <div style={{ display: 'flex', gap: 6 }}>
                              <motion.button 
                                whileTap={{ scale: 0.8 }}
                                onClick={(e) => { e.stopPropagation(); toggleLayerLock(layer.object); }} 
                                style={{ background: 'none', border: 'none', color: layer.locked ? THEME.primary : THEME.textMuted, cursor: 'pointer', padding: 6, display: 'flex' }}
                                title={layer.locked ? "Unlock Layer" : "Lock Layer"}
                              >
                                {layer.locked ? <FaLock size={12} /> : <FaUnlock size={12} />}
                              </motion.button>
                              <motion.button 
                                whileTap={{ scale: 0.8 }}
                                onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layer.object); }} 
                                style={{ background: 'none', border: 'none', color: layer.visible ? THEME.primary : THEME.textMuted, cursor: 'pointer', padding: 6, display: 'flex' }}
                              >
                                {layer.visible ? <FaCheck size={12} /> : <FaTimes size={12} />}
                              </motion.button>
                              <motion.button 
                                whileTap={{ scale: 0.8 }}
                                onClick={(e) => { e.stopPropagation(); deleteLayer(layer.object); }} 
                                style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', padding: 6, display: 'flex' }}
                              >
                                <FaTrash size={12} />
                              </motion.button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                    {layers.length === 0 && (
                      <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.1)' }}>
                        <FaLayerGroup size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
                        <p style={{ fontSize: 12, fontWeight: 600 }}>No layers yet</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTool === 'assets' && (
                  <motion.div
                    key="assets"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PanelTitle>Assets & Graphics</PanelTitle>
                    <SectionLabel>Upload Personal Assets</SectionLabel>
                    <p style={{ fontSize: 12, color: THEME.textMuted, marginBottom: 16 }}>Add your logos, brand icons, or custom graphics to your design.</p>
                    
                    <div 
                      onClick={() => document.getElementById('asset-upload-input').click()}
                      style={{
                        padding: '30px 20px', border: `2px dashed ${THEME.border}`,
                        borderRadius: 20, display: 'flex', flexDirection: 'column',
                        alignItems: 'center', gap: 12, cursor: 'pointer',
                        background: 'rgba(255,255,255,0.02)', transition: 'all 0.2s'
                      }}
                      onMouseOver={e => { e.currentTarget.style.borderColor = THEME.primary; e.currentTarget.style.background = 'rgba(91,240,165,0.05)'; }}
                      onMouseOut={e => { e.currentTarget.style.borderColor = THEME.border; e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                    >
                      <div style={{
                        width: 48, height: 48, borderRadius: 14, background: `${THEME.primary}22`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: THEME.primary
                      }}>
                        <FaCloudUploadAlt size={24} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Click to Upload</span>
                      <span style={{ fontSize: 11, color: THEME.textMuted }}>SVG, PNG, JPG supported</span>
                      <input 
                        id="asset-upload-input" 
                        type="file" 
                        accept="image/*" 
                        onChange={handleUploadAsset} 
                        style={{ display: 'none' }} 
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {selectedLayerId && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                style={{
                  padding: '16px 20px', background: THEME.surface, borderTop: `1px solid ${THEME.border}`,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  boxShadow: '0 -4px 20px rgba(0,0,0,0.1)'
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 900, color: THEME.textMuted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Layer Actions</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <motion.button 
                    whileHover={{ background: 'rgba(255,255,255,0.08)', scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => moveLayerUp(fabricRef.current.getActiveObject())} 
                    title="Bring Forward" 
                    style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${THEME.border}`, background: 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <HiOutlineArrowSmUp size={18} />
                  </motion.button>
                  <motion.button 
                    whileHover={{ background: 'rgba(255,255,255,0.08)', scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => moveLayerDown(fabricRef.current.getActiveObject())} 
                    title="Send Backward" 
                    style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${THEME.border}`, background: 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <HiOutlineArrowSmDown size={18} />
                  </motion.button>
                  {selectedLayerId !== 'main-image' && (
                    <motion.button 
                      whileHover={{ background: 'rgba(239, 68, 68, 0.2)', scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => deleteLayer(fabricRef.current.getActiveObject())} 
                      title="Delete" 
                      style={{ width: 36, height: 36, borderRadius: 10, border: 'none', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <FaTrash size={14} />
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}

          </div>
        </motion.div>
      )}
    </AnimatePresence>

  </div>

  <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes glow { from { box-shadow: 0 0 5px ${THEME.primary}22; } to { box-shadow: 0 0 20px ${THEME.primary}66; } }

        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        .animate-float { animation: float 3s ease-in-out infinite; }

        input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #fff; cursor: pointer; border: 3px solid ${THEME.primary}; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${THEME.border}; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: ${THEME.textMuted}; }

        select { cursor: pointer; -webkit-appearance: none; }
        input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      `}</style>

      {/* ── DOWNLOAD MODAL ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showDownloadModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(16px)',
            }}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              style={{
                width: 440, background: THEME.panel, borderRadius: 32, padding: 32,
                border: `1px solid ${THEME.border}`, boxShadow: `0 40px 100px rgba(0,0,0,0.8), 0 0 30px ${THEME.primary}15`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>Export Settings</h2>
                <motion.button 
                  whileHover={{ background: 'rgba(255,255,255,0.08)', rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowDownloadModal(false)} 
                  style={{ background: 'rgba(255,255,255,0.03)', border: 'none', color: '#fff', cursor: 'pointer', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <FaTimes size={18} />
                </motion.button>
              </div>

              <SectionLabel>Output Dimensions</SectionLabel>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number" value={downloadConfig.width}
                    onChange={e => {
                      const w = parseInt(e.target.value) || 0;
                      const h = downloadConfig.lockAspect && fabricRef.current
                        ? Math.round(w * (fabricRef.current.height / fabricRef.current.width))
                        : downloadConfig.height;
                      setDownloadConfig(prev => ({ ...prev, width: w, height: h }));
                    }}
                    style={{ width: '100%', background: '#1a1a1a', border: `1px solid ${THEME.border}`, borderRadius: 12, padding: '12px 14px', color: '#fff', fontSize: 14, outline: 'none' }}
                  />
                  <span style={{ position: 'absolute', right: 12, top: 12, fontSize: 10, color: THEME.primary, fontWeight: 800 }}>W</span>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.1)', fontWeight: 900 }}>/</div>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number" value={downloadConfig.height}
                    onChange={e => {
                      const h = parseInt(e.target.value) || 0;
                      const w = downloadConfig.lockAspect && fabricRef.current
                        ? Math.round(h * (fabricRef.current.width / fabricRef.current.height))
                        : downloadConfig.width;
                      setDownloadConfig(prev => ({ ...prev, width: w, height: h }));
                    }}
                    style={{ width: '100%', background: '#1a1a1a', border: `1px solid ${THEME.border}`, borderRadius: 12, padding: '12px 14px', color: '#fff', fontSize: 14, outline: 'none' }}
                  />
                  <span style={{ position: 'absolute', right: 12, top: 12, fontSize: 10, color: THEME.primary, fontWeight: 800 }}>H</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, cursor: 'pointer' }}
                onClick={() => setDownloadConfig(prev => ({ ...prev, lockAspect: !prev.lockAspect }))}>
                <Toggle value={downloadConfig.lockAspect} onChange={() => {}} />
                <span style={{ fontSize: 13, color: THEME.textMuted, fontWeight: 600 }}>Constrain proportions</span>
              </div>

              <SectionLabel>Format & Quality</SectionLabel>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24, background: THEME.surface, padding: 4, borderRadius: 14 }}>
                {['png', 'jpg', 'webp'].map(fmt => (
                  <motion.button
                    key={fmt} 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setDownloadConfig(prev => ({ ...prev, format: fmt }))}
                    style={{
                      padding: '12px 0', borderRadius: 10, border: 'none',
                      background: downloadConfig.format === fmt ? THEME.primary : 'transparent',
                      color: downloadConfig.format === fmt ? '#000' : THEME.textMuted,
                      fontSize: 12, fontWeight: 900, textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s'
                    }}
                  >{fmt}</motion.button>
                ))}
              </div>

              {downloadConfig.format !== 'png' && (
                <div style={{ marginBottom: 24 }}>
                  <Slider label="Export Quality" value={Math.round(downloadConfig.quality * 100)} min={10} max={100}
                    onChange={v => setDownloadConfig(prev => ({ ...prev, quality: v / 100 }))} unit="%" />
                </div>
              )}

              <SectionLabel>Filename</SectionLabel>
              <div style={{ marginBottom: 32 }}>
                <input
                  type="text" value={downloadConfig.filename}
                  onChange={e => setDownloadConfig(prev => ({ ...prev, filename: e.target.value }))}
                  placeholder="masterpiece"
                  style={{ width: '100%', background: '#1a1a1a', border: `1px solid ${THEME.border}`, borderRadius: 12, padding: '12px 14px', color: '#fff', fontSize: 14, outline: 'none' }}
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02, y: -2, boxShadow: `0 10px 25px ${THEME.primary}44` }}
                whileTap={{ scale: 0.98 }}
                onClick={performDownload}
                style={{
                  width: '100%', padding: '18px 0', borderRadius: 20, border: 'none',
                  background: THEME.accent,
                  color: '#000', fontSize: 16, fontWeight: 900, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                }}
              >
                <FaDownload size={18} /> Confirm Export
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ── FINISH OVERLAY ────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {done && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 10000, background: THEME.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Outfit, Inter, sans-serif', padding: '20px'
            }}
          >
            {/* Animated background elements */}
            <motion.div 
              animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              style={{
                position: 'absolute', top: '-10%', right: '-10%', width: '50%', height: '50%',
                background: `radial-gradient(circle, ${THEME.primary}15 0%, transparent 70%)`,
                filter: 'blur(80px)', pointerEvents: 'none'
              }}
            />
            <motion.div 
              animate={{ scale: [1.2, 1, 1.2], rotate: [0, -90, 0] }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              style={{
                position: 'absolute', bottom: '-10%', left: '-10%', width: '50%', height: '50%',
                background: `radial-gradient(circle, ${THEME.primary}10 0%, transparent 70%)`,
                filter: 'blur(80px)', pointerEvents: 'none'
              }}
            />

            <motion.div 
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              style={{
                width: '100%', maxWidth: 580, maxHeight: '95vh', padding: '30px', 
                textAlign: 'center', position: 'relative', zIndex: 10,
                background: 'rgba(10, 10, 10, 0.8)', backdropFilter: 'blur(20px)',
                borderRadius: 40, border: `1px solid ${THEME.border}`,
                boxShadow: THEME.shadow, overflowY: 'auto',
                display: 'flex', flexDirection: 'column', alignItems: 'center'
              }}
              className="messages-scroll-area" // Reuse existing scrollbar style
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                style={{
                  width: 60, height: 60, borderRadius: 18, background: THEME.accent,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20, boxShadow: `0 15px 30px ${THEME.primary}44`
                }}
              >
                <FaCheck size={30} color="#000" />
              </motion.div>

              <h2 style={{ fontSize: 32, fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-0.04em' }}>
                Production Ready.
              </h2>
              <p style={{ color: THEME.textMuted, fontSize: 15, fontWeight: 500, marginBottom: 24, lineHeight: 1.5, maxWidth: 450 }}>
                Your creative vision has been transformed into a <span style={{ color: THEME.primary, fontWeight: 700 }}>masterpiece</span>. Ready to share with the world?
              </p>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{
                  background: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 8, marginBottom: 30,
                  border: `1px solid ${THEME.border}`,
                  boxShadow: `0 20px 50px rgba(0,0,0,0.3)`,
                  position: 'relative', overflow: 'hidden', width: '100%',
                  maxHeight: '40vh', display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}
              >
                <img src={doneImageUrl} alt="Final Result" style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: 18, display: 'block', objectFit: 'contain' }} />
                <div style={{
                  position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.2), transparent)',
                  pointerEvents: 'none'
                }} />
              </motion.div>

              <div style={{ display: 'flex', gap: 15, justifyContent: 'center', width: '100%', marginTop: 'auto' }}>
                <motion.button 
                  whileHover={{ background: 'rgba(255,255,255,0.08)', x: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDone(false)} 
                  style={{
                    flex: 1, padding: '16px 0', borderRadius: 16, border: `1px solid ${THEME.border}`,
                    background: 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', fontWeight: 700,
                    fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                  }}
                >
                  <FaUndo size={12} /> Edit Further
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02, y: -2, boxShadow: `0 15px 30px ${THEME.primary}44` }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => triggerDownload(doneImageUrl, 'ad-genie-export', 'png')}
                  style={{
                    flex: 1.5, padding: '16px 0', borderRadius: 16, border: 'none',
                    background: THEME.accent, color: '#000',
                    cursor: 'pointer', fontWeight: 900, fontSize: 14,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
                  }}
                >
                  <FaDownload size={16} /> Download Ad
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>

  );
};

export default ImageEditingPage;