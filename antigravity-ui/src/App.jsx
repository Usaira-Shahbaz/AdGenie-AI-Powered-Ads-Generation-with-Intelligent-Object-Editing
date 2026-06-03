import React, { useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('Upload an image to begin');
  const [imageLoaded, setImageLoaded] = useState(false); // ← state for button enable
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState(null);
  const [transformKey, setTransformKey] = useState(0);

  const canvasRef = useRef(null);
  const bgImageRef = useRef(null);      // original HTMLImageElement
  const maskedBgRef = useRef(null);     // offscreen canvas with segments erased
  const bgScaleRef = useRef(1);
  const imageFileRef = useRef(null);
  const segmentsRef = useRef([]);
  const draggingRef = useRef(null);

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
          ctx.strokeStyle = '#ff007f';
          ctx.lineWidth = 3;
        } else {
          ctx.strokeStyle = '#00d2ff';
          ctx.lineWidth = 2;
        }
        ctx.strokeRect(seg.x, seg.y, seg.w, seg.h);
        
        const hs = 10;
        ctx.fillStyle = i === selectedSegmentIndex ? '#ff007f' : '#00d2ff';
        [[seg.x, seg.y], [seg.x + seg.w - hs, seg.y],
         [seg.x, seg.y + seg.h - hs], [seg.x + seg.w - hs, seg.y + seg.h - hs]]
          .forEach(([hx, hy]) => ctx.fillRect(hx, hy, hs, hs));
      }
        
      ctx.restore();
    });
  }, [selectedSegmentIndex]);

  // ── IMAGE UPLOAD ─────────────────────────────────────────────────────────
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

      const img = new Image();
      img.onload = () => {
        bgImageRef.current = img;

        const maxW = Math.floor(window.innerWidth * 0.68);
        const maxH = Math.floor(window.innerHeight * 0.78);
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);

        bgScaleRef.current = scale;

        const canvas = canvasRef.current;
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);

        render();
        setImageLoaded(true); // ← triggers re-render, enables button
        setStatus('Image loaded! Enter a prompt and click Generate.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // ── SEGMENT ───────────────────────────────────────────────────────────────
  const handleSegment = async () => {
    if (!imageFileRef.current || !prompt) return;
    setLoading(true);
    setSelectedSegmentIndex(null);
    setStatus('⏳ Segmenting… please wait (this can take ~10s on CPU)');

    // Always segment from original image so detections are accurate
    const formData = new FormData();
    const blob = await (await fetch(imageFileRef.current)).blob();
    formData.append('image', blob, 'input.png');
    formData.append('text_prompt', prompt);

    try {
      const res = await axios.post('http://localhost:8002/segment', formData);
      const objects = res.data.objects;

      if (!objects || objects.length === 0) {
        setStatus('⚠ No objects detected. Try a different prompt.');
        return;
      }

      const scale = bgScaleRef.current;
      const newSegs = [];

      await Promise.all(objects.map(obj => new Promise((resolve) => {
        const img = new Image();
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

      // Build a pixel-precise mask from ONLY the new segments (existing bg already inpainted)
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
        // If we have a previous inpainted background, use it as the source image
        // so that all prior inpaints are preserved and built upon.
        let imgBlob;
        if (maskedBgRef.current) {
          // Export current inpainted bg (scaled) — scale up to original resolution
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

        const inpRes = await axios.post('http://localhost:8002/inpaint', fd);
        if (inpRes.data.inpainted) {
          const inpImg = new Image();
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
          };
          inpImg.src = inpRes.data.inpainted;
        } else {
          throw new Error(inpRes.data.error || 'Inpaint failed');
        }
      } catch (inpErr) {
        console.warn('Inpaint API error, falling back to black fill:', inpErr);
        // Fallback: black fill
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
      setStatus('❌ Segmentation failed. Is the backend running on port 8002?');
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
    const pos = getPos(canvas, e);
    const segs = segmentsRef.current;
    
    let clickedIndex = null;
    
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i];
      const cx = s.x + s.w / 2;
      const cy = s.y + s.h / 2;
      
      // Translate point to segment center
      const dx = pos.x - cx;
      const dy = pos.y - cy;
      
      // Inverse rotate
      const rad = -(s.rotation || 0) * Math.PI / 180;
      const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
      
      // Inverse scale
      const segScale = s.scale || 1;
      const sx = rx / segScale;
      const sy = ry / segScale;
      
      // Check bounds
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

    // Render without bounding boxes/UI handles
    render(true);

    const link = document.createElement('a');
    link.download = 'antigravity-composition.png';
    link.href = canvas.toDataURL('image/png');
    link.click();

    // Re-render with UI elements again
    render(false);
  };

  // ── JSX ───────────────────────────────────────────────────────────────────
  return (
    <div className="app-container">
      <header className="premium-header">
        <h1>LangSegment <span className="highlight">Interactive</span></h1>
        <p>AI-powered segmentation • Drag &amp; drop objects freely</p>
      </header>

      <main className="main-content">
        <div className="controls-panel">
          <div className="control-group">
            <label>1. Upload Image</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="file-input" />
          </div>

          <div className="control-group">
            <label>2. Describe Objects</label>
            <input
              type="text"
              placeholder="e.g. car, person, dog..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="text-input"
              onKeyDown={(e) => e.key === 'Enter' && handleSegment()}
            />
          </div>

          <button
            onClick={handleSegment}
            disabled={loading || !imageLoaded}
            className={`action-button ${loading ? 'loading' : ''}`}
          >
            {loading ? '⏳ Processing...' : '✨ Generate Segments'}
          </button>

          <div className="status-box">{status}</div>

          {imageLoaded && (
            <button 
              onClick={handleDownload} 
              className="action-button" 
              style={{ marginTop: '1rem', background: 'linear-gradient(135deg, #0ba360, #3cba92)' }}
            >
              📥 Download Image
            </button>
          )}

          {selectedSegmentIndex !== null && segmentsRef.current[selectedSegmentIndex] && (
            <div className="control-group active-segment-controls" key={transformKey}>
              <label>Transform Selected Object</label>
              <div className="slider-row">
                <span>Scale:</span>
                <input 
                  type="range" 
                  min="0.1" 
                  max="3" 
                  step="0.1" 
                  value={segmentsRef.current[selectedSegmentIndex].scale || 1} 
                  onChange={(e) => updateSegmentTransform('scale', parseFloat(e.target.value))}
                />
              </div>
              <div className="slider-row">
                <span>Rotate:</span>
                <input 
                  type="range" 
                  min="-180" 
                  max="180" 
                  step="1" 
                  value={segmentsRef.current[selectedSegmentIndex].rotation || 0} 
                  onChange={(e) => updateSegmentTransform('rotation', parseFloat(e.target.value))}
                />
              </div>
              <button onClick={deleteSelectedSegment} className="action-button danger">Delete Segment</button>
            </div>
          )}
        </div>

        <div className="canvas-wrapper">
          <canvas
            ref={canvasRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
          />
        </div>
      </main>

      <footer className="footer">
        <p>Powered by LangSAM &amp; SAM2 • Drag any highlighted object to reposition it</p>
      </footer>
    </div>
  );
}

export default App;
