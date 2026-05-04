import React, { useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaMagic, FaDownload, FaArrowLeft, FaEraser, FaExpand, 
  FaRedo, FaSave, FaSpinner, FaHistory, FaUpload 
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';

const SEGMENT_API = import.meta.env.VITE_SEGMENT_API_URL || 'http://localhost:8002';

function MagicEditPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialImage = location.state?.image || null;

  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(initialImage ? 'Image loaded! Enter a prompt and click Generate.' : 'Upload an image to begin');
  const [imageLoaded, setImageLoaded] = useState(!!initialImage);
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState(null);
  const [transformKey, setTransformKey] = useState(0);

  const canvasRef = useRef(null);
  const bgImageRef = useRef(null);      // original HTMLImageElement
  const maskedBgRef = useRef(null);     // offscreen canvas with segments erased
  const bgScaleRef = useRef(1);
  const imageFileRef = useRef(initialImage);
  const segmentsRef = useRef([]);
  const draggingRef = useRef(null);

  const primaryColor = "#5bf0a5";
  const bgColor = "#050505";
  const cardBg = "#111";
  const borderColor = "#222";

  // ── RENDER ───────────────────────────────────────────────────────────────
  const render = useCallback((hideUI = false) => {
    const isHideUI = typeof hideUI === 'boolean' ? hideUI : false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw masked background (segments erased) if available, else original
    const bg = maskedBgRef.current || bgImageRef.current;
    if (bg) {
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
    }

    segmentsRef.current.forEach((seg, i) => {
      ctx.save();
      const cx = seg.x + seg.w / 2;
      const cy = seg.y + seg.h / 2;
      
      ctx.translate(cx, cy);
      ctx.rotate((seg.rotation || 0) * Math.PI / 180);
      const scale = seg.scale || 1;
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      ctx.drawImage(seg.img, seg.x, seg.y, seg.w, seg.h);
      
      if (!isHideUI) {
        if (i === selectedSegmentIndex) {
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 3;
          ctx.shadowBlur = 10;
          ctx.shadowColor = primaryColor;
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.3)';
          ctx.lineWidth = 1;
          ctx.shadowBlur = 0;
        }
        ctx.strokeRect(seg.x, seg.y, seg.w, seg.h);
        
        if (i === selectedSegmentIndex) {
            const hs = 10;
            ctx.fillStyle = primaryColor;
            [[seg.x, seg.y], [seg.x + seg.w - hs, seg.y],
             [seg.x, seg.y + seg.h - hs], [seg.x + seg.w - hs, seg.y + seg.h - hs]]
              .forEach(([hx, hy]) => ctx.fillRect(hx, hy, hs, hs));
        }
      }
        
      ctx.restore();
    });
  }, [selectedSegmentIndex, primaryColor]);

  // ── IMAGE UPLOAD & INIT ──────────────────────────────────────────────────
  const setupImage = useCallback((src) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      bgImageRef.current = img;

      const maxW = Math.floor(window.innerWidth * 0.68);
      const maxH = Math.floor(window.innerHeight * 0.78);
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);

      bgScaleRef.current = scale;

      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        render();
      }
      setImageLoaded(true);
      setStatus('Image loaded! Enter a prompt and click Generate.');
    };
    img.src = src;
  }, [render]);

  useEffect(() => {
    if (initialImage) {
      setupImage(initialImage);
    }
  }, [initialImage, setupImage]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    segmentsRef.current = [];
    setSelectedSegmentIndex(null);
    maskedBgRef.current = null; // reset masked background on new upload
    setImageLoaded(false);
    setStatus('Loading image…');

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      imageFileRef.current = dataUrl;
      setupImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // ── SEGMENT ───────────────────────────────────────────────────────────────
  const handleSegment = async (overridePrompt = null) => {
    const activePrompt = typeof overridePrompt === 'string' ? overridePrompt : prompt;
    if (!imageFileRef.current || !activePrompt) return;
    setLoading(true);
    setSelectedSegmentIndex(null);
    setStatus('⏳ Segmenting… please wait (this can take ~10s on CPU)');

    // Always segment from original image so detections are accurate
    const formData = new FormData();
    const blob = await (await fetch(imageFileRef.current)).blob();
    formData.append('image', blob, 'input.png');
    formData.append('text_prompt', activePrompt);

    try {
      const res = await axios.post(`${SEGMENT_API}/segment`, formData);
      const objects = res.data.objects;

      if (!objects || objects.length === 0) {
        setStatus('⚠ No objects detected. Try a different prompt.');
        toast.error("No objects found with that prompt.");
        return;
      }

      const scale = bgScaleRef.current;
      const newSegs = [];

      await Promise.all(objects.map(obj => new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          newSegs.push({
            img,
            x: obj.x * scale,
            y: obj.y * scale,
            w: obj.width * scale,
            h: obj.height * scale,
            scale: 1,
            rotation: 0
          });
          resolve();
        };
        img.src = obj.image;
      })));

      // ── CUMULATIVE: append new segments to existing ones ──
      const allSegs = [...segmentsRef.current, ...newSegs];
      segmentsRef.current = allSegs;
      const totalCount = allSegs.length;
      setStatus('🎨 Inpainting background… please wait');

      // Build a pixel-precise mask from ONLY the new segments
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width  = bgImageRef.current.width;
      maskCanvas.height = bgImageRef.current.height;
      const maskCtx = maskCanvas.getContext('2d');
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

      const invScale = 1 / bgScaleRef.current;
      newSegs.forEach((seg) => {
        const ox = Math.round(seg.x * invScale);
        const oy = Math.round(seg.y * invScale);
        const ow = Math.round(seg.w * invScale);
        const oh = Math.round(seg.h * invScale);

        // Draw segment onto temp canvas to read its alpha channel
        const tmp = document.createElement('canvas');
        tmp.width = ow; tmp.height = oh;
        const tc = tmp.getContext('2d');
        tc.drawImage(seg.img, 0, 0, ow, oh);
        const pixels = tc.getImageData(0, 0, ow, oh);

        // Convert alpha → white mask (R=G=B=alpha, A=255)
        for (let p = 0; p < pixels.data.length; p += 4) {
          const a = pixels.data[p + 3];
          pixels.data[p] = a;
          pixels.data[p + 1] = a;
          pixels.data[p + 2] = a;
          pixels.data[p + 3] = 255;
        }
        tc.putImageData(pixels, 0, 0);
        maskCtx.drawImage(tmp, ox, oy);
      });

      try {
        // ── CUMULATIVE: inpaint on top of the already-inpainted background ──
        let imgBlob;
        if (maskedBgRef.current) {
          const exportCanvas = document.createElement('canvas');
          exportCanvas.width  = bgImageRef.current.width;
          exportCanvas.height = bgImageRef.current.height;
          exportCanvas.getContext('2d').drawImage(
            maskedBgRef.current, 0, 0, exportCanvas.width, exportCanvas.height
          );
          imgBlob = await new Promise((res) => exportCanvas.toBlob(res, 'image/png'));
        } else {
          imgBlob = await (await fetch(imageFileRef.current)).blob();
        }
        const maskBlob = await new Promise((res) => maskCanvas.toBlob(res, 'image/png'));

        const fd = new FormData();
        fd.append('image', imgBlob, 'image.png');
        fd.append('mask',  maskBlob, 'mask.png');

        const inpRes = await axios.post(`${SEGMENT_API}/inpaint`, fd);
        if (inpRes.data.inpainted) {
          const inpImg = new Image();
          inpImg.crossOrigin = "anonymous";
          inpImg.onload = () => {
            const canvas = canvasRef.current;
            const offscreen = document.createElement('canvas');
            offscreen.width  = canvas.width;
            offscreen.height = canvas.height;
            // Draw the inpainted image back onto the scaled canvas
            offscreen.getContext('2d').drawImage(inpImg, 0, 0, canvas.width, canvas.height);
            maskedBgRef.current = offscreen;
            render();
            setStatus(`✅ ${newSegs.length} new object(s) added (${totalCount} total). Enter another prompt to add more!`);
            toast.success("AI Magic complete!");
          };
          inpImg.src = inpRes.data.inpainted;
        } else {
          throw new Error(inpRes.data.error || 'Inpaint failed');
        }
      } catch (inpErr) {
        console.warn('Inpaint API error, falling back to black fill:', inpErr);
        // Fallback: black fill
        const canvas = canvasRef.current;
        const offscreen = document.createElement('canvas');
        offscreen.width  = canvas.width;
        offscreen.height = canvas.height;
        const offCtx = offscreen.getContext('2d');
        offCtx.drawImage(bgImageRef.current, 0, 0, canvas.width, canvas.height);
        offCtx.fillStyle = '#000000';
        newSegs.forEach((seg) => offCtx.fillRect(seg.x, seg.y, seg.w, seg.h));
        maskedBgRef.current = offscreen;
        render();
        setStatus(`✅ ${newSegs.length} object(s) segmented! (Inpaint fallback: black fill)`);
      }
    } catch (err) {
      console.error(err);
      setStatus('❌ AI Magic failed. Please check your connection or try again.');
      toast.error("Failed to connect to AI server.");
    } finally {
      setLoading(false);
    }
  };

  // ── DRAG ─────────────────────────────────────────────────────────────────
  const getPos = (canvas, e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (cx - rect.left) * (canvas.width / rect.width),
      y: (cy - rect.top)  * (canvas.height / rect.height)
    };
  };

  const onMouseDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pos = getPos(canvas, e);
    const segs = segmentsRef.current;
    
    let clickedIndex = null;
    
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i];
      const cx = s.x + s.w / 2;
      const cy = s.y + s.h / 2;
      
      const dx = pos.x - cx;
      const dy = pos.y - cy;
      
      const rad = -(s.rotation || 0) * Math.PI / 180;
      const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
      
      const segScale = s.scale || 1;
      const sx = rx / segScale;
      const sy = ry / segScale;
      
      if (sx >= -s.w / 2 && sx <= s.w / 2 && sy >= -s.h / 2 && sy <= s.h / 2) {
        clickedIndex = i;
        draggingRef.current = { index: i, startX: pos.x, startY: pos.y, origX: s.x, origY: s.y };
        break;
      }
    }
    
    setSelectedSegmentIndex(clickedIndex);
  };

  const onMouseMove = (e) => {
    if (!draggingRef.current) return;
    const canvas = canvasRef.current;
    const pos = getPos(canvas, e);
    const d = draggingRef.current;
    segmentsRef.current[d.index].x = d.origX + (pos.x - d.startX);
    segmentsRef.current[d.index].y = d.origY + (pos.y - d.startY);
    render();
  };

  const onMouseUp = () => { draggingRef.current = null; };

  useEffect(() => {
    render();
  }, [render]);

  const updateSegmentTransform = (key, value) => {
    if (selectedSegmentIndex === null) return;
    const seg = segmentsRef.current[selectedSegmentIndex];
    if (seg) {
      seg[key] = value;
      render();
      setTransformKey(k => k + 1);
    }
  };

  const deleteSelectedSegment = () => {
    if (selectedSegmentIndex === null) return;
    segmentsRef.current.splice(selectedSegmentIndex, 1);
    setSelectedSegmentIndex(null);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    render(true);
    const link = document.createElement('a');
    link.download = 'ai-magic-edit.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    render(false);
  };

  const handleGoToAdvanced = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      render(true);
      const dataUrl = canvas.toDataURL('image/png');
      render(false);
      navigate('/editor', { state: { image: dataUrl } });
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: bgColor, color: "#fff", fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <header className="h-16 border-b flex items-center justify-between px-6" style={{ borderColor }}>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <FaArrowLeft />
          </button>
          <div className="flex items-center gap-2">
            <FaMagic style={{ color: primaryColor }} />
            <h1 className="text-lg font-bold">LangSegment <span className="text-white/40 font-normal ml-2">Interactive</span></h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all text-sm font-medium">
            <FaDownload /> Download
          </button>
          <button onClick={handleGoToAdvanced} className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-bold text-black" style={{ backgroundColor: primaryColor }}>
            Advanced Editor <FaExpand />
          </button>
        </div>
      </header>

      <main className="flex h-[calc(100vh-64px)] overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 border-r flex flex-col p-6 overflow-y-auto" style={{ borderColor, backgroundColor: cardBg }}>
          <div className="mb-8">
            <label className="text-[10px] uppercase tracking-widest text-[#5bf0a5] font-bold block mb-4">1. Asset Source</label>
            <div className="space-y-4">
              <div 
                className="relative group cursor-pointer"
                onClick={() => document.getElementById('image-upload').click()}
              >
                <div className="w-full py-3 px-4 border-2 border-dashed border-white/10 rounded-xl hover:border-[#5bf0a5]/50 transition-all flex items-center justify-center gap-3 bg-white/5">
                  <FaUpload className="text-white/40 group-hover:text-[#5bf0a5] transition-colors" />
                  <span className="text-xs text-white/60 group-hover:text-white transition-colors">Upload New Image</span>
                </div>
                <input 
                  id="image-upload"
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="hidden" 
                />
              </div>
            </div>
          </div>

          <div className="mb-8">
            <label className="text-[10px] uppercase tracking-widest text-[#5bf0a5] font-bold block mb-4">2. Configuration</label>
            <div className="space-y-5">
               <div>
                  <label className="text-xs text-white/60 mb-2 block font-medium">Describe Objects to Isolate</label>
                  <input 
                    type="text"
                    placeholder="e.g. car, person, dog..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSegment()}
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3.5 text-sm focus:border-[#5bf0a5]/50 focus:outline-none transition-all"
                  />
                  {/* Quick Tags */}
                  <div className="flex gap-2 mt-2">
                     {['text', 'product', 'logo'].map(tag => (
                        <button
                          key={tag}
                          onClick={() => {
                            setPrompt(tag);
                            // Short delay to allow state update before trigger
                            setTimeout(() => handleSegment(tag), 50);
                          }}
                          className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-white/50 hover:border-[#5bf0a5] hover:text-[#5bf0a5] transition-all capitalize"
                        >
                          + {tag}
                        </button>
                     ))}
                  </div>
               </div>
               <button 
                 onClick={handleSegment}
                 disabled={loading || !imageLoaded}
                 className="w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-30 relative overflow-hidden group"
                 style={{ background: `linear-gradient(135deg, ${primaryColor}, #3dd989)`, color: '#000' }}
               >
                 {loading ? <FaSpinner className="animate-spin" /> : <FaMagic />}
                 {loading ? 'Processing...' : 'Generate Segments'}
               </button>
            </div>
          </div>

          <div className="flex-1">
             <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-[11px] text-white/50 leading-relaxed italic mb-6">
               <FaHistory className="inline mr-2 opacity-50" />
               {status}
             </div>

             {selectedSegmentIndex !== null && segmentsRef.current[selectedSegmentIndex] && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="space-y-6 pt-6 border-t border-white/10"
                 key={transformKey}
               >
                 <label className="text-[10px] uppercase tracking-widest text-[#5bf0a5] font-bold block">Object Controls</label>
                 
                 <div className="space-y-5">
                    <div>
                        <div className="flex justify-between text-[11px] mb-3">
                            <span className="text-white/60">Scale</span>
                            <span style={{ color: primaryColor }} className="font-mono">{Math.round((segmentsRef.current[selectedSegmentIndex].scale || 1) * 100)}%</span>
                        </div>
                        <input 
                          type="range" min="0.1" max="3" step="0.1" 
                          value={segmentsRef.current[selectedSegmentIndex].scale || 1} 
                          onChange={(e) => updateSegmentTransform('scale', parseFloat(e.target.value))}
                          className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#5bf0a5]"
                        />
                    </div>

                    <div>
                        <div className="flex justify-between text-[11px] mb-3">
                            <span className="text-white/60">Rotation</span>
                            <span style={{ color: primaryColor }} className="font-mono">{segmentsRef.current[selectedSegmentIndex].rotation || 0}°</span>
                        </div>
                        <input 
                          type="range" min="-180" max="180" step="1" 
                          value={segmentsRef.current[selectedSegmentIndex].rotation || 0} 
                          onChange={(e) => updateSegmentTransform('rotation', parseFloat(e.target.value))}
                          className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#5bf0a5]"
                        />
                    </div>
                 </div>

                 <button 
                   onClick={deleteSelectedSegment} 
                   className="w-full py-3 rounded-xl border border-red-500/30 text-red-400 text-[11px] font-bold hover:bg-red-500/10 transition-all flex items-center justify-center gap-2"
                 >
                   <FaEraser size={12} /> Delete Segment
                 </button>
               </motion.div>
             )}
          </div>

          <div className="mt-auto pt-6 border-t border-white/5">
             <p className="text-[10px] text-white/30 text-center leading-relaxed">
                Powered by LangSAM & SAM2<br/>Drag any highlighted object to reposition it
             </p>
          </div>
        </aside>

        {/* Canvas Area */}
        <section className="flex-1 relative flex items-center justify-center bg-black overflow-hidden p-10">
           <div className="relative shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-xl overflow-hidden border border-white/5 bg-[#0a0a0a]">
              {!imageLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white/20">
                   <FaMagic size={48} className="animate-pulse" />
                   <p className="text-sm font-medium">Waiting for image asset...</p>
                </div>
              )}
              <canvas
                ref={canvasRef}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
                style={{ cursor: draggingRef.current ? 'grabbing' : 'crosshair' }}
              />
           </div>
        </section>
      </main>
    </div>
  );
}

export default MagicEditPage;
