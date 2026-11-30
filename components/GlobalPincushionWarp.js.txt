// components/GlobalPincushionWarp.js
'use client';

import { useEffect, useRef } from 'react';

export default function GlobalPincushionWarp({ children }) {
  const wrapperRef = useRef(null);
  const feDispRef = useRef(null);
  const stateRef = useRef({ lastY: 0, smoothVel: 0 });

  // Generate viewport-sized concave pincushion displacement map
  useEffect(() => {
    const feImage = document.getElementById('viewport-pincushion-map');
    if (!feImage) return;

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      // ny: -1 (top) -> 0 (middle waist) -> +1 (bottom)
      const ny = (y / (size - 1)) * 2 - 1;
      // Waist curve: 1.0 at middle of screen, 0.0 at top & bottom corners
      const waist = Math.max(0, 1 - ny * ny);
      const waistCurve = waist * waist;

      for (let x = 0; x < size; x++) {
        // nx: -1 (left edge) -> 0 (center) -> +1 (right edge)
        const nx = (x / (size - 1)) * 2 - 1;

        // Pull left and right sides inward toward x = 0 while keeping corners wide
        const pullX = -nx * waistCurve;
        const r = Math.max(0, Math.min(255, Math.round(128 + pullX * 127)));

        // Slight inward bow on top and bottom edges toward y = 0
        const bow = Math.max(0, 1 - nx * nx);
        const pullY = -ny * bow * bow * 0.42;
        const g = Math.max(0, Math.min(255, Math.round(128 + pullY * 127)));

        const idx = (y * size + x) * 4;
        img.data[idx] = r;
        img.data[idx + 1] = g;
        img.data[idx + 2] = 128;
        img.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    feImage.setAttribute('href', canvas.toDataURL('image/png'));
  }, []);

  // Drive full-page pincushion warp from scroll velocity
  useEffect(() => {
    stateRef.current.lastY = window.scrollY;
    let rafId;

    const update = () => {
      const currentY = window.scrollY;
      const delta = currentY - stateRef.current.lastY;
      stateRef.current.lastY = currentY;

      const clamped = Math.max(-100, Math.min(100, delta));
      stateRef.current.smoothVel += (clamped - stateRef.current.smoothVel) * 0.16;

      if (Math.abs(stateRef.current.smoothVel) < 0.05) {
        stateRef.current.smoothVel = 0;
      }

      const absV = Math.abs(stateRef.current.smoothVel);

      if (feDispRef.current && wrapperRef.current) {
        if (absV === 0) {
          feDispRef.current.setAttribute('scale', '0');
          wrapperRef.current.style.filter = 'none';
        } else {
          // Strong concave inward pinch while scrolling
          const scale = Math.min(140, absV * 2.4);
          feDispRef.current.setAttribute('scale', scale.toFixed(1));
          wrapperRef.current.style.filter = 'url(#viewport-pincushion-filter)';
        }
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <>
      <svg
        width="0"
        height="0"
        style={{ position: 'fixed', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter
            id="viewport-pincushion-filter"
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              id="viewport-pincushion-map"
              result="dispMap"
              preserveAspectRatio="none"
            />
            <feDisplacementMap
              ref={feDispRef}
              in="SourceGraphic"
              in2="dispMap"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div
        ref={wrapperRef}
        style={{
          minHeight: '100vh',
          backgroundColor: '#080808',
          willChange: 'filter',
        }}
      >
        {children}
      </div>
    </>
  );
}