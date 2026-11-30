// components/GenieShowcase.js
'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import LiquidRevealMedia from './LiquidRevealMedia';

const NAV_LINKS = [
  { id: '3d', label: '3D WORK', href: '/work/3d' },
  { id: 'compositing-2d', label: 'COMPOSITING & 2D', href: '/work/compositing-2d' },
  { id: 'misc', label: 'MISCELLANEOUS', href: '/work/misc' },
];

export default function GenieShowcase({ categoryId, categoryTitle, categorySubtitle, projects }) {
  const plateRefs = useRef([]);
  const feDispRef = useRef(null);
  const streamRef = useRef(null);
  const scrollState = useRef({ lastY: 0, smoothVel: 0 });

  // Build concave pincushion displacement map matching the sketch:
  // Corners stay pinned outward; left & right sides pull inward at the vertical waist.
  useEffect(() => {
    const feImage = document.getElementById('pincushion-disp-img');
    if (!feImage) return;

    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const imgData = ctx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      // ny: -1 (top edge) -> 0 (center waist) -> +1 (bottom edge)
      const ny = (y / (size - 1)) * 2 - 1;
      // Waist curve: 1.0 at middle (y=0), 0.0 at top & bottom corners (y=±1)
      const waistFactor = Math.max(0, 1 - ny * ny);
      const smoothWaist = waistFactor * waistFactor;

      for (let x = 0; x < size; x++) {
        // nx: -1 (left edge) -> 0 (center) -> +1 (right edge)
        const nx = (x / (size - 1)) * 2 - 1;

        // To pull left edge (nx < 0) RIGHT and right edge (nx > 0) LEFT:
        // In SVG feDisplacementMap, R < 128 shifts source pixels RIGHT; R > 128 shifts source pixels LEFT.
        // Because we want the inner image pulled inward (meaning outer black background shifts into the edges),
        // we sample outward from center: R > 128 on left (nx < 0), R < 128 on right (nx > 0).
        const pullInward = -nx * smoothWaist;
        const r = Math.max(0, Math.min(255, Math.round(128 + pullInward * 127)));

        // Slight top/bottom inward bow at horizontal center (nx = 0) just like the sketch
        const topBottomBow = -ny * (1 - nx * nx) * 0.28;
        const g = Math.max(0, Math.min(255, Math.round(128 + topBottomBow * 127)));

        const idx = (y * size + x) * 4;
        imgData.data[idx] = r;
        imgData.data[idx + 1] = g;
        imgData.data[idx + 2] = 128;
        imgData.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    feImage.setAttribute('href', c.toDataURL('image/png'));
  }, []);

  // Scroll velocity -> concave pinch while scrolling, clean snap back when stopped
  useEffect(() => {
    scrollState.current.lastY = window.scrollY;
    let rafId;

    const tick = () => {
      const currY = window.scrollY;
      const delta = currY - scrollState.current.lastY;
      scrollState.current.lastY = currY;

      const clamped = Math.max(-90, Math.min(90, delta));
      scrollState.current.smoothVel += (clamped - scrollState.current.smoothVel) * 0.16;

      if (Math.abs(scrollState.current.smoothVel) < 0.05) {
        scrollState.current.smoothVel = 0;
      }

      const absV = Math.abs(scrollState.current.smoothVel);

      if (feDispRef.current && streamRef.current) {
        if (absV === 0) {
          feDispRef.current.setAttribute('scale', '0');
          streamRef.current.style.filter = 'none';
        } else {
          const warpScale = Math.min(115, absV * 1.9);
          feDispRef.current.setAttribute('scale', warpScale.toFixed(1));
          streamRef.current.style.filter = 'url(#pincushion-warp-filter)';
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [projects.length, categoryId]);

  return (
    <>
      <svg width="0" height="0" style={{ position: 'fixed', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id="pincushion-warp-filter" x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
            <feImage id="pincushion-disp-img" result="dispMap" preserveAspectRatio="none" />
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

      <style>{`
        .showcase-root {
          background-color: #080808;
          color: #E8E8E6;
          min-height: 100vh;
          position: relative;
        }

        .corner-tl {
          position: fixed;
          top: 22px;
          left: 22px;
          z-index: 50;
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #E8E8E6;
        }

        .corner-badge {
          width: 34px;
          height: 34px;
          border: 1px solid rgba(232, 232, 230, 0.55);
          border-radius: 999px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(-28deg);
          font-family: var(--font-mono), monospace;
          font-size: 0.64rem;
        }

        .corner-label {
          font-family: var(--font-mono), monospace;
          font-size: 0.65rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          line-height: 1.3;
        }

        .corner-tr {
          position: fixed;
          top: 22px;
          right: 22px;
          z-index: 50;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .corner-nav-link {
          font-family: var(--font-mono), monospace;
          font-size: 0.64rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(232, 232, 230, 0.58);
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .corner-nav-link:hover,
        .corner-nav-link.active {
          color: #FFFFFF;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        @media (min-width: 900px) {
          .corner-tl { top: 32px; left: 36px; }
          .corner-tr { top: 32px; right: 36px; }
        }

        .section-banner {
          max-width: 1120px;
          margin: 0 auto;
          padding: 108px 24px 24px;
          text-align: center;
          box-sizing: border-box;
        }

        .section-banner h1 {
          font-family: var(--font-serif-display), Georgia, serif;
          font-size: clamp(2.1rem, 4.2vw, 3.4rem);
          font-weight: 900;
          letter-spacing: -0.03em;
          margin: 0 0 0.4rem 0;
        }

        .section-banner p {
          font-family: var(--font-sans), sans-serif;
          font-size: 0.9rem;
          color: #9A9A96;
          margin: 0 auto;
          max-width: 540px;
        }

        .artwork-stream {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 24px 20px 100px;
          display: flex;
          flex-direction: column;
          gap: 88px;
          box-sizing: border-box;
        }

        @media (min-width: 900px) {
          .artwork-stream {
            padding: 36px 96px 120px;
            gap: 110px;
          }
        }

        .artwork-plate {
          position: relative;
          width: 100%;
          display: flex;
          flex-direction: column;
        }

        .artwork-frame-link {
          display: block;
          width: 100%;
          height: clamp(320px, 72vh, 820px);
          background-color: #0E0E0E;
          border: 1.5px solid rgba(232, 232, 230, 0.35);
          position: relative;
          overflow: hidden;
          text-decoration: none;
          cursor: pointer;
          transition: border-color 0.25s ease;
        }

        .artwork-frame-link:hover {
          border-color: #FFFFFF;
        }

        .sketch-meta-corner {
          align-self: flex-end;
          text-align: right;
          margin-top: -26px;
          margin-right: 12px;
          position: relative;
          z-index: 15;
          background: rgba(8, 8, 8, 0.88);
          backdrop-filter: blur(6px);
          padding: 10px 16px;
          border: 1px solid rgba(232, 232, 230, 0.25);
          max-width: 88%;
        }

        @media (min-width: 900px) {
          .sketch-meta-corner {
            margin-top: -34px;
            margin-right: 24px;
            padding: 12px 20px;
          }
        }

        .sketch-title-link {
          text-decoration: none;
          color: #FFFFFF;
          display: block;
        }

        .sketch-title {
          font-family: var(--font-serif-display), Georgia, serif;
          font-size: clamp(1.6rem, 3.2vw, 2.65rem);
          font-weight: 900;
          line-height: 1.02;
          letter-spacing: -0.02em;
          margin: 0 0 4px 0;
        }

        .sketch-details {
          font-family: var(--font-mono), monospace;
          font-size: 0.68rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #A8A8A2;
          margin: 0;
        }

        .sketch-audio-bar {
          margin-top: 10px;
          width: 100%;
          max-width: 300px;
          height: 32px;
        }

        .showcase-footer {
          text-align: center;
          padding: 24px 16px 4