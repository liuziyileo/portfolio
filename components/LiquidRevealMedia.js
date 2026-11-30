// components/LiquidRevealMedia.js
'use client';

import { useEffect, useRef, useState } from 'react';

export default function LiquidRevealMedia({ coverUrl, wireframeUrl, alt }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const dropsRef = useRef([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false, lastX: 0, lastY: 0 });
  const [hintActive, setHintActive] = useState(true);

  useEffect(() => {
    if (!wireframeUrl || !coverUrl) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let rafId;
    let mounted = true;

    const coverImg = new Image();
    const wireImg = new Image();
    coverImg.crossOrigin = 'anonymous';
    wireImg.crossOrigin = 'anonymous';
    coverImg.src = coverUrl;
    wireImg.src = wireframeUrl;

    let loaded = 0;
    const onLoad = () => {
      loaded += 1;
      resize();
    };
    coverImg.onload = onLoad;
    wireImg.onload = onLoad;

    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');

    const resize = () => {
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    // Draw full uncropped image centered inside box (contain)
    const drawContainFit = (context, img, w, h) => {
      if (!img.complete || img.naturalWidth === 0) return;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > boxRatio) {
        drawH = w / imgRatio;
        offsetY = (h - drawH) / 2;
      } else {
        drawW = h * imgRatio;
        offsetX = (w - drawW) / 2;
      }
      context.drawImage(img, offsetX, offsetY, drawW, drawH);
    };

    const render = () => {
      if (!mounted) return;
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(render);
        return;
      }

      if (maskCanvas.width !== Math.floor(w) || maskCanvas.height !== Math.floor(h)) {
        maskCanvas.width = Math.floor(w);
        maskCanvas.height = Math.floor(h);
      }

      if (pointerRef.current.active) {
        dropsRef.current.push({
          x: pointerRef.current.x,
          y: pointerRef.current.y,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
          radius: Math.min(w, h) * 0.14,
          life: 1.0,
          decay: 0.015,
          phase: Math.random() * Math.PI * 2,
          wobble: 0.09,
        });
      }

      maskCtx.clearRect(0, 0, w, h);

      for (let i = dropsRef.current.length - 1; i >= 0; i--) {
        const d = dropsRef.current[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.92;
        d.vy *= 0.92;
        d.phase += d.wobble;
        d.life -= d.decay;

        if (d.life <= 0) {
          dropsRef.current.splice(i, 1);
          continue;
        }

        const r = Math.max(18, d.radius) * Math.sin(Math.min(1, d.life) * (Math.PI / 2));
        maskCtx.save();
        maskCtx.translate(d.x, d.y);
        maskCtx.beginPath();
        const pts = 12;
        for (let p = 0; p <= pts; p++) {
          const ang = (p / pts) * Math.PI * 2;
          const wave =
            Math.sin(ang * 3 + d.phase) * (r * 0.14) +
            Math.cos(ang * 2 - d.phase * 1.3) * (r * 0.1);
          const currR = Math.max(2, r + wave);
          const px = Math.cos(ang) * currR;
          const py = Math.sin(ang) * currR;
          if (p === 0) maskCtx.moveTo(px, py);
          else maskCtx.lineTo(px, py);
        }
        maskCtx.closePath();

        const grad = maskCtx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.15);
        grad.addColorStop(0, `rgba(0,0,0,${Math.min(1, d.life * 1.4)})`);
        grad.addColorStop(0.72, `rgba(0,0,0,${Math.min(0.95, d.life * 1.1)})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        maskCtx.fillStyle = grad;
        maskCtx.fill();
        maskCtx.restore();
      }

      ctx.clearRect(0, 0, w, h);

      if (loaded >= 2) {
        drawContainFit(ctx, wireImg, w, h);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(maskCanvas, 0, 0, w, h);
        ctx.globalCompositeOperation = 'destination-over';
        drawContainFit(ctx, coverImg, w, h);
        ctx.globalCompositeOperation = 'source-over';
      } else if (coverImg.complete) {
        drawContainFit(ctx, coverImg, w, h);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      mounted = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [coverUrl, wireframeUrl]);

  const handlePointerMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const vx = x - pointerRef.current.lastX;
    const vy = y - pointerRef.current.lastY;

    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.lastX = x;
    pointerRef.current.lastY = y;
    pointerRef.current.active = true;

    if (hintActive) setHintActive(false);

    const dist = Math.hypot(vx, vy);
    const steps = Math.min(8, Math.max(1, Math.floor(dist / 14)));
    const baseR = Math.min(rect.width, rect.height) * 0.13;
    for (let s = 1; s <= steps; s++) {
      dropsRef.current.push({
        x: x - (vx * s) / steps,
        y: y - (vy * s) / steps,
        vx: vx * 0.12,
        vy: vy * 0.12,
        radius: baseR,
        life: 1.0,
        decay: 0.015,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.09,
      });
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  // Uncropped responsive image when no wireframe is attached
  if (!wireframeUrl) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0E0E0E',
        }}
      >
        {coverUrl && (
          <img
            src={coverUrl}
            alt={alt || ''}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        backgroundColor: '#0E0E0E',
        touchAction: 'pan-y',
        cursor: 'crosshair',
      }}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          backgroundColor: 'rgba(8, 8, 8, 0.82)',
          color: '#E8E8E6',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '0.64rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          padding: '5px 10px',
          borderRadius: '2px',
          pointerEvents: 'none',
          border: '1px solid rgba(255,255,255,0.2)',
        }}
      >
        {hintActive ? '◉ Hover / Drag for Wireframe Topology' : '◉ Topology Active'}
      </div>
    </div>
  );
}