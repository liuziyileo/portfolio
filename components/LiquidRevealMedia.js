// components/LiquidRevealMedia.js
'use client';

import { useEffect, useRef, useState } from 'react';

export default function LiquidRevealMedia({ coverUrl, wireframeUrl, alt }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const dropsRef = useRef([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false, lastX: 0, lastY: 0 });
  const [isTouchHintVisible, setIsTouchHintVisible] = useState(true);

  useEffect(() => {
    if (!wireframeUrl || !coverUrl) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let isMounted = true;

    const coverImg = new Image();
    const wireImg = new Image();
    coverImg.crossOrigin = 'anonymous';
    wireImg.crossOrigin = 'anonymous';
    coverImg.src = coverUrl;
    wireImg.src = wireframeUrl;

    let loadedCount = 0;
    const onImgLoad = () => {
      loadedCount += 1;
    };
    coverImg.onload = onImgLoad;
    wireImg.onload = onImgLoad;

    const resize = () => {
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Offscreen mask canvas for organic liquid blob accumulation
    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');

    const spawnDrop = (x, y, vx = 0, vy = 0) => {
      const speed = Math.hypot(vx, vy);
      const baseRadius = Math.min(95, Math.max(46, 52 + speed * 0.65));
      dropsRef.current.push({
        x,
        y,
        vx: vx * 0.18 + (Math.random() - 0.5) * 1.4,
        vy: vy * 0.18 + (Math.random() - 0.5) * 1.4,
        radius: baseRadius,
        life: 1.0,
        decay: 0.014 + Math.random() * 0.006,
        phase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.08 + Math.random() * 0.06,
      });

      // Spawn secondary satellite droplets for Lando-style liquid edge breakup
      if (speed > 4 && Math.random() > 0.35) {
        dropsRef.current.push({
          x: x + (Math.random() - 0.5) * 34,
          y: y + (Math.random() - 0.5) * 34,
          vx: vx * 0.25 + (Math.random() - 0.5) * 2.5,
          vy: vy * 0.25 + (Math.random() - 0.5) * 2.5,
          radius: baseRadius * (0.35 + Math.random() * 0.25),
          life: 0.9,
          decay: 0.02,
          phase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.12,
        });
      }

      if (dropsRef.current.length > 90) {
        dropsRef.current.shift();
      }
    };

    const drawCoverFit = (context, img, w, h) => {
      if (!img.complete || img.naturalWidth === 0) return;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > boxRatio) {
        drawW = h * imgRatio;
        offsetX = -(drawW - w) / 2;
      } else {
        drawH = w / imgRatio;
        offsetY = -(drawH - h) / 2;
      }
      context.drawImage(img, offsetX, offsetY, drawW, drawH);
    };

    const render = () => {
      if (!isMounted) return;
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w === 0 || h === 0) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      if (maskCanvas.width !== Math.floor(w) || maskCanvas.height !== Math.floor(h)) {
        maskCanvas.width = Math.floor(w);
        maskCanvas.height = Math.floor(h);
      }

      // Continuously emit liquid blob while hovering or touching
      if (pointerRef.current.active) {
        spawnDrop(pointerRef.current.x, pointerRef.current.y, 0, 0);
      }

      // Update & draw organic liquid mask
      maskCtx.clearRect(0, 0, w, h);

      for (let i = dropsRef.current.length - 1; i >= 0; i--) {
        const d = dropsRef.current[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.92;
        d.vy *= 0.92;
        d.phase += d.wobbleSpeed;
        d.life -= d.decay;

        if (d.life <= 0) {
          dropsRef.current.splice(i, 1);
          continue;
        }

        const r = d.radius * Math.sin(Math.min(1, d.life) * (Math.PI / 2));
        maskCtx.save();
        maskCtx.translate(d.x, d.y);
        maskCtx.beginPath();

        // Organic 8-point liquid contour
        const points = 12;
        for (let p = 0; p <= points; p++) {
          const angle = (p / points) * Math.PI * 2;
          const wave =
            Math.sin(angle * 3 + d.phase) * (r * 0.14) +
            Math.cos(angle * 2 - d.phase * 1.3) * (r * 0.1);
          const currR = Math.max(2, r + wave);
          const px = Math.cos(angle) * currR;
          const py = Math.sin(angle) * currR;
          if (p === 0) maskCtx.moveTo(px, py);
          else maskCtx.lineTo(px, py);
        }
        maskCtx.closePath();

        const grad = maskCtx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.15);
        grad.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, d.life * 1.4)})`);
        grad.addColorStop(0.72, `rgba(0, 0, 0, ${Math.min(0.95, d.life * 1.1)})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        maskCtx.fillStyle = grad;
        maskCtx.fill();
        maskCtx.restore();
      }

      // Composite: 1) Draw wireframe inside liquid mask, 2) Draw beauty cover behind it
      ctx.clearRect(0, 0, w, h);

      if (loadedCount >= 2) {
        // Draw wireframe first
        drawCoverFit(ctx, wireImg, w, h);

        // Keep wireframe only where liquid blobs exist
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(maskCanvas, 0, 0, w, h);

        // Fill remaining area with default shaded beauty cover
        ctx.globalCompositeOperation = 'destination-over';
        drawCoverFit(ctx, coverImg, w, h);

        ctx.globalCompositeOperation = 'source-over';
      } else if (coverImg.complete) {
        drawCoverFit(ctx, coverImg, w, h);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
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

    if (isTouchHintVisible) setIsTouchHintVisible(false);

    // Interpolate blobs between fast mouse/finger movements for a seamless liquid ribbon
    const dist = Math.hypot(vx, vy);
    const steps = Math.min(8, Math.max(1, Math.floor(dist / 12)));
    for (let s = 1; s <= steps; s++) {
      const ix = x - (vx * s) / steps;
      const iy = y - (vy * s) / steps;
      dropsRef.current.push({
        x: ix,
        y: iy,
        vx: vx * 0.14,
        vy: vy * 0.14,
        radius: 62,
        life: 1.0,
        decay: 0.015,
        phase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.09,
      });
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  // Standard static image when no wireframe render is uploaded
  if (!wireframeUrl) {
    return (
      <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', backgroundColor: '#111' }}>
        {coverUrl && (
          <img
            src={coverUrl}
            alt={alt || ''}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        handlePointerMove(e);
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#0D0D0D',
        touchAction: 'pan-y',
        cursor: 'crosshair',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />

      {/* SUBTLE TOPOLOGY BADGE */}
      <div
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          backgroundColor: 'rgba(8, 8, 8, 0.78)',
          color: '#E8E8E6',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '0.62rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          padding: '4px 8px',
          borderRadius: '2px',
          pointerEvents: 'none',
          backdropFilter: 'blur(4px)',
          border: '1px solid rgba(255,255,255,0.16)',
        }}
      >
        {isTouchHintVisible ? '◉ Hover / Drag for Topology' : '◉ Topology Active'}
      </div>
    </div>
  );
}