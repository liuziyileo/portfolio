// components/LiquidRevealMedia.js
'use client';

import { useEffect, useRef, useState } from 'react';

export default function LiquidRevealMedia({ coverUrl, wireframeUrl, passes = [], alt }) {
  // Combine legacy wireframeUrl + new passes array cleanly
  const normalizedPasses = [
    ...(wireframeUrl ? [{ label: 'Wireframe', url: wireframeUrl }] : []),
    ...(Array.isArray(passes) ? passes.filter((p) => p?.url) : []),
  ];

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const dropsRef = useRef([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false, lastX: 0, lastY: 0 });

  const [activePassIdx, setActivePassIdx] = useState(0);
  const [topologyMode, setTopologyMode] = useState(false);

  const activePassIdxRef = useRef(0);
  const topologyModeRef = useRef(false);

  useEffect(() => {
    activePassIdxRef.current = activePassIdx;
  }, [activePassIdx]);

  useEffect(() => {
    topologyModeRef.current = topologyMode;
  }, [topologyMode]);

  useEffect(() => {
    if (normalizedPasses.length === 0 || !coverUrl) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let rafId;
    let mounted = true;

    const coverImg = new Image();
    coverImg.crossOrigin = 'anonymous';
    coverImg.src = coverUrl;

    const passImgs = normalizedPasses.map((p) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = p.url;
      return img;
    });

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

    const drawContainFit = (context, img, w, h) => {
      if (!img || !img.complete || img.naturalWidth === 0) return;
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

    const createOrganicDrop = (x, y, vx, vy, baseRadius) => {
      const jitterX = (Math.random() - 0.5) * 18;
      const jitterY = (Math.random() - 0.5) * 18;
      const speed = Math.hypot(vx, vy);

      dropsRef.current.push({
        x: x + jitterX,
        y: y + jitterY,
        vx: vx * (0.1 + Math.random() * 0.14) + (Math.random() - 0.5) * 2.2,
        vy: vy * (0.1 + Math.random() * 0.14) + (Math.random() - 0.5) * 2.2,
        radius: baseRadius * (0.65 + Math.random() * 0.7),
        stretchX: 1 + Math.min(0.65, speed * 0.018) * (0.6 + Math.random() * 0.8),
        stretchY: 1 - Math.min(0.3, speed * 0.008) * Math.random(),
        angle: speed > 1 ? Math.atan2(vy, vx) : Math.random() * Math.PI * 2,
        life: 1.0,
        decay: 0.012 + Math.random() * 0.01,
        phaseA: Math.random() * Math.PI * 2,
        phaseB: Math.random() * Math.PI * 2,
        phaseC: Math.random() * Math.PI * 2,
        freqA: 2 + Math.floor(Math.random() * 3),
        freqB: 3 + Math.floor(Math.random() * 4),
        freqC: 5 + Math.floor(Math.random() * 4),
        ampA: 0.16 + Math.random() * 0.14,
        ampB: 0.12 + Math.random() * 0.12,
        ampC: 0.06 + Math.random() * 0.08,
        wobbleSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.07 + Math.random() * 0.09),
      });

      if (Math.random() > 0.42) {
        const scatterAngle = Math.random() * Math.PI * 2;
        const scatterDist = baseRadius * (0.55 + Math.random() * 0.85);
        dropsRef.current.push({
          x: x + Math.cos(scatterAngle) * scatterDist,
          y: y + Math.sin(scatterAngle) * scatterDist,
          vx: Math.cos(scatterAngle) * (1.2 + Math.random() * 2.4),
          vy: Math.sin(scatterAngle) * (1.2 + Math.random() * 2.4),
          radius: baseRadius * (0.18 + Math.random() * 0.34),
          stretchX: 1 + Math.random() * 0.45,
          stretchY: 0.85 + Math.random() * 0.25,
          angle: scatterAngle,
          life: 0.85 + Math.random() * 0.15,
          decay: 0.018 + Math.random() * 0.012,
          phaseA: Math.random() * Math.PI * 2,
          phaseB: Math.random() * Math.PI * 2,
          phaseC: Math.random() * Math.PI * 2,
          freqA: 2,
          freqB: 4,
          freqC: 7,
          ampA: 0.22,
          ampB: 0.14,
          ampC: 0.08,
          wobbleSpeed: 0.12,
        });
      }

      if (dropsRef.current.length > 110) {
        dropsRef.current.splice(0, dropsRef.current.length - 110);
      }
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

      if (pointerRef.current.active && Math.random() > 0.25) {
        createOrganicDrop(
          pointerRef.current.x,
          pointerRef.current.y,
          0,
          0,
          Math.min(w, h) * 0.12
        );
      }

      maskCtx.clearRect(0, 0, w, h);

      for (let i = dropsRef.current.length - 1; i >= 0; i--) {
        const d = dropsRef.current[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.91;
        d.vy *= 0.91;
        d.phaseA += d.wobbleSpeed;
        d.phaseB -= d.wobbleSpeed * 1.35;
        d.phaseC += d.wobbleSpeed * 1.9;
        d.life -= d.decay;

        if (d.life <= 0) {
          dropsRef.current.splice(i, 1);
          continue;
        }

        const r = Math.max(12, d.radius) * Math.sin(Math.min(1, d.life) * (Math.PI / 2));
        maskCtx.save();
        maskCtx.translate(d.x, d.y);
        maskCtx.rotate(d.angle);
        maskCtx.scale(d.stretchX, d.stretchY);
        maskCtx.beginPath();

        const pts = 20;
        for (let p = 0; p <= pts; p++) {
          const ang = (p / pts) * Math.PI * 2;
          const wave =
            Math.sin(ang * d.freqA + d.phaseA) * (r * d.ampA) +
            Math.cos(ang * d.freqB + d.phaseB) * (r * d.ampB) +
            Math.sin(ang * d.freqC + d.phaseC) * (r * d.ampC);
          const currR = Math.max(2, r + wave);
          const px = Math.cos(ang) * currR;
          const py = Math.sin(ang) * currR;
          if (p === 0) maskCtx.moveTo(px, py);
          else maskCtx.lineTo(px, py);
        }
        maskCtx.closePath();

        const grad = maskCtx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 1.25);
        grad.addColorStop(0, `rgba(0,0,0,${Math.min(1, d.life * 1.45)})`);
        grad.addColorStop(0.7, `rgba(0,0,0,${Math.min(0.95, d.life * 1.15)})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        maskCtx.fillStyle = grad;
        maskCtx.fill();
        maskCtx.restore();
      }

      ctx.clearRect(0, 0, w, h);

      const selectedPassImg = passImgs[activePassIdxRef.current] || passImgs[0];

      if (coverImg.complete && selectedPassImg?.complete) {
        const baseLayer = topologyModeRef.current ? selectedPassImg : coverImg;
        const revealLayer = topologyModeRef.current ? coverImg : selectedPassImg;

        drawContainFit(ctx, revealLayer, w, h);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(maskCanvas, 0, 0, w, h);
        ctx.globalCompositeOperation = 'destination-over';
        drawContainFit(ctx, baseLayer, w, h);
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
  }, [coverUrl, JSON.stringify(normalizedPasses)]);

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

    const dist = Math.hypot(vx, vy);
    const steps = Math.min(7, Math.max(1, Math.floor(dist / 16)));
    const baseR = Math.min(rect.width, rect.height) * 0.12;
    for (let s = 1; s <= steps; s++) {
      const ix = x - (vx * s) / steps;
      const iy = y - (vy * s) / steps;
      const jitterX = (Math.random() - 0.5) * 14;
      const jitterY = (Math.random() - 0.5) * 14;
      dropsRef.current.push({
        x: ix + jitterX,
        y: iy + jitterY,
        vx: vx * 0.14 + (Math.random() - 0.5) * 2.0,
        vy: vy * 0.14 + (Math.random() - 0.5) * 2.0,
        radius: baseR * (0.65 + Math.random() * 0.65),
        stretchX: 1 + Math.min(0.6, dist * 0.015),
        stretchY: 0.85 + Math.random() * 0.25,
        angle: dist > 1 ? Math.atan2(vy, vx) : Math.random() * Math.PI * 2,
        life: 1.0,
        decay: 0.013 + Math.random() * 0.008,
        phaseA: Math.random() * Math.PI * 2,
        phaseB: Math.random() * Math.PI * 2,
        phaseC: Math.random() * Math.PI * 2,
        freqA: 2 + Math.floor(Math.random() * 3),
        freqB: 4 + Math.floor(Math.random() * 3),
        freqC: 6 + Math.floor(Math.random() * 3),
        ampA: 0.18 + Math.random() * 0.12,
        ampB: 0.12 + Math.random() * 0.1,
        ampC: 0.07 + Math.random() * 0.06,
        wobbleSpeed: (Math.random() > 0.5 ? 1 : -1) * 0.1,
      });
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  if (normalizedPasses.length === 0) {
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

      {/* TOP-LEFT CONTROLS: INVERT SWITCH + MULTI-PASS SELECTOR */}
      <div
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          top: '14px',
          left: '14px',
          zIndex: 25,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <button
          type="button"
          onClick={() => setTopologyMode((prev) => !prev)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: topologyMode ? '#E8E8E6' : 'rgba(8, 8, 8, 0.85)',
            color: topologyMode ? '#080808' : '#E8E8E6',
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '0.64rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            padding: '7px 12px',
            borderRadius: '999px',
            border: '1px solid rgba(232, 232, 230, 0.45)',
            cursor: 'pointer',
            backdropFilter: 'blur(6px)',
          }}
        >
          <span>Topology Active: {topologyMode ? 'ON' : 'OFF'}</span>
        </button>

        {/* PASS PILLS WHEN MORE THAN 1 PASS IS UPLOADED */}
        {normalizedPasses.length > 1 &&
          normalizedPasses.map((pass, idx) => {
            const isSelected = activePassIdx === idx;
            return (
              <button
                key={`${pass.label}-${idx}`}
                type="button"
                onClick={() => setActivePassIdx(idx)}
                style={{
                  backgroundColor: isSelected ? '#FFFFFF' : 'rgba(8, 8, 8, 0.82)',
                  color: isSelected ? '#080808' : '#E8E8E6',
                  fontFamily: 'var(--font-mono), monospace',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  padding: '6px 10px',
                  borderRadius: '999px',
                  border: '1px solid rgba(232, 232, 230, 0.4)',
                  cursor: 'pointer',
                  backdropFilter: 'blur(6px)',
                }}
              >
                {pass.label}
              </button>
            );
          })}
      </div>
    </div>
  );
}