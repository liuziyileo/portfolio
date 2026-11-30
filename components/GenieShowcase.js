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
  const scrollState = useRef({ lastY: 0, smoothVel: 0 });

  // Generate radial concave hourglass displacement map (pulls left & right sides inward at vertical center)
  useEffect(() => {
    const feImage = document.getElementById('blackhole-disp-img');
    if (!feImage) return;

    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const imgData = ctx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      // Normalized vertical position: -1 at top, 0 at center waist, +1 at bottom
      const ny = (y / (size - 1)) * 2 - 1;
      // Bell curve peaking at y = 0 (vertical center)
      const waistPinch = Math.cos(ny * (Math.PI / 2));
      const pinchCurve = waistPinch * waistPinch;

      for (let x = 0; x < size; x++) {
        // Normalized horizontal position: -1 at left edge, 0 at center, +1 at right edge
        const nx = (x / (size - 1)) * 2 - 1;

        // Pull edges inward toward x = 0 (left side shifts right [+], right side shifts left [-])
        // In feDisplacementMap, R=128 is neutral, >128 shifts left, <128 shifts right
        const shiftX = nx * pinchCurve;
        const r = Math.max(0, Math.min(255, Math.round(128 + shiftX * 127)));

        // Slight vertical compression toward center
        const shiftY = ny * (1 - Math.abs(nx) * 0.4) * 0.35;
        const g = Math.max(0, Math.min(255, Math.round(128 + shiftY * 127)));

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

  // Scroll-velocity loop driving both SVG concave inward-side warp and 3D perspective
  useEffect(() => {
    scrollState.current.lastY = window.scrollY;
    let rafId;

    const tick = () => {
      const currY = window.scrollY;
      const delta = currY - scrollState.current.lastY;
      scrollState.current.lastY = currY;

      const clamped = Math.max(-85, Math.min(85, delta));
      scrollState.current.smoothVel += (clamped - scrollState.current.smoothVel) * 0.14;

      if (Math.abs(scrollState.current.smoothVel) < 0.08) {
        scrollState.current.smoothVel = 0;
      }

      const v = scrollState.current.smoothVel;
      const absV = Math.abs(v);

      // Update SVG black-hole concave pinch intensity (0 when stopped -> up to 95 during fast scroll)
      if (feDispRef.current) {
        const warpScale = Math.min(95, absV * 1.45);
        feDispRef.current.setAttribute('scale', warpScale.toFixed(1));
      }

      // Subtle overall scale & tilt compression
      const pinchScaleX = 1 - Math.min(0.1, absV * 0.0014);
      const pinchScaleY = 1 - Math.min(0.06, absV * 0.0008);

      plateRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = `scale3d(${pinchScaleX.toFixed(4)}, ${pinchScaleY.toFixed(4)}, 1)`;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [projects.length, categoryId]);

  return (
    <>
      {/* HIDDEN SVG CONCAVE BLACK-HOLE PINCH FILTER */}
      <svg width="0" height="0" style={{ position: 'fixed', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id="blackhole-pinch-filter" x="-12%" y="-8%" width="124%" height="116%" colorInterpolationFilters="sRGB">
            <feImage id="blackhole-disp-img" result="dispMap" preserveAspectRatio="none" />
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

        /* TOP-LEFT LOGO + INDEX RETURN */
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

        /* TOP-RIGHT SECTION NAVIGATION */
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

        /* SECTION INTRO HEADER */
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

        /* FULL-FOCUS ARTWORK STREAM (MATCHING SKETCH) */
        .artwork-stream {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 24px 20px 100px;
          display: flex;
          flex-direction: column;
          gap: 88px;
          box-sizing: border-box;
          filter: url(#blackhole-pinch-filter);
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
          will-change: transform;
          transform-origin: center center;
        }

        /* FULL-VIEWPORT UNCROPPED ARTWORK FRAME */
        .artwork-frame-link {
          display: block;
          width: 100%;
          height: clamp(320px, 72vh, 820px);
          background-color: #0E0E0E;
          border: 1px solid rgba(232, 232, 230, 0.22);
          position: relative;
          overflow: hidden;
          text-decoration: none;
          cursor: pointer;
          transition: border-color 0.25s ease;
        }

        .artwork-frame-link:hover {
          border-color: rgba(232, 232, 230, 0.7);
        }

        /* BOTTOM-RIGHT OVERLAPPING TITLE + DETAILS (MATCHING SKETCH) */
        .sketch-meta-corner {
          align-self: flex-end;
          text-align: right;
          margin-top: -26px;
          margin-right: 12px;
          position: relative;
          z-index: 15;
          pointer-events: auto;
          background: rgba(8, 8, 8, 0.86);
          backdrop-filter: blur(6px);
          padding: 10px 16px;
          border: 1px solid rgba(232, 232, 230, 0.22);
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
          padding: 24px 16px 48px;
          font-family: var(--font-mono), monospace;
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(232, 232, 230, 0.5);
        }
      `}</style>

      <div className="showcase-root">
        {/* TOP-LEFT RETURN TO 3-PILLAR LANDING */}
        <Link href="/" className="corner-tl">
          <span className="corner-badge">LL</span>
          <span className="corner-label">
            ← INDEX<br />
            LEO LIU
          </span>
        </Link>

        {/* TOP-RIGHT CATEGORY SWITCHER + STUDIO LINK */}
        <nav className="corner-tr">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={`corner-nav-link ${categoryId === item.id ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/studio" className="corner-nav-link" style={{ marginTop: '8px' }}>
            STUDIO ↗
          </Link>
        </nav>

        <header className="section-banner">
          <h1>{categoryTitle}</h1>
          {categorySubtitle && <p>{categorySubtitle}</p>}
        </header>

        <main className="artwork-stream">
          {projects.length === 0 ? (
            <p style={{ textAlign: 'center', fontFamily: 'var(--font-mono), monospace', fontSize: '0.8rem', color: '#8E8E8A' }}>
              No works in {categoryTitle} yet. Add projects in <Link href="/studio" style={{ color: '#FFF' }}>/studio</Link>.
            </p>
          ) : (
            projects.map((project, idx) => (
              <article
                key={project._id}
                ref={(el) => (plateRefs.current[idx] = el)}
                className="artwork-plate"
              >
                {/* CLICKABLE ANYWHERE UNCROPPED ARTWORK FRAME */}
                <Link href={`/project/${project.slug}`} className="artwork-frame-link">
                  <LiquidRevealMedia
                    coverUrl={project.coverUrl}
                    wireframeUrl={project.wireframeUrl}
                    alt={project.title}
                  />
                </Link>

                {/* BOTTOM-RIGHT TITLE + DETAILS (MATCHING SKETCH) */}
                <div className="sketch-meta-corner">
                  <Link href={`/project/${project.slug}`} className="sketch-title-link">
                    <h2 className="sketch-title">{project.title}</h2>
                  </Link>
                  <p className="sketch-details">
                    {[project.softwareUsed, project.year, 'Click for Breakdown →']
                      .filter(Boolean)
                      .join(' • ')}
                  </p>

                  {project.audioUrl && (
                    <audio
                      controls
                      preload="metadata"
                      src={project.audioUrl}
                      className="sketch-audio-bar"
                    />
                  )}
                </div>
              </article>
            ))
          )}
        </main>

        <footer className="showcase-footer">
          © Leo Liu 2026 — All Rights Reserved
        </footer>
      </div>
    </>
  );
}