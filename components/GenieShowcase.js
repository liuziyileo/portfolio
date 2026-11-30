// components/GenieShowcase.js
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import LiquidRevealMedia from './LiquidRevealMedia';

const FILTERS = [
  { id: 'all', label: 'ALL WORKS' },
  { id: '3d', label: '3D WORK' },
  { id: 'compositing-2d', label: 'COMPOSITING & 2D' },
  { id: 'misc', label: 'MISCELLANEOUS' },
];

export default function GenieShowcase({ profile, projects }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const cardRefs = useRef([]);
  const scrollState = useRef({
    lastY: 0,
    velocity: 0,
    smoothVelocity: 0,
  });

  const filteredProjects =
    activeFilter === 'all'
      ? projects
      : projects.filter((p) => (p.category || '3d') === activeFilter);

  // GENIE PINCH-BACK SCROLL ENGINE
  useEffect(() => {
    scrollState.current.lastY = window.scrollY;
    let rafId;

    const tick = () => {
      const currentY = window.scrollY;
      const delta = currentY - scrollState.current.lastY;
      scrollState.current.lastY = currentY;

      // Clamp raw scroll delta and interpolate smoothly back to 0 when stopped
      const clampedDelta = Math.max(-75, Math.min(75, delta));
      scrollState.current.smoothVelocity +=
        (clampedDelta - scrollState.current.smoothVelocity) * 0.14;

      // Snap completely to zero when velocity is tiny
      if (Math.abs(scrollState.current.smoothVelocity) < 0.08) {
        scrollState.current.smoothVelocity = 0;
      }

      const v = scrollState.current.smoothVelocity;
      const absV = Math.abs(v);
      const viewportH = window.innerHeight;

      cardRefs.current.forEach((el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + rect.height / 2;
        const distFromCenter = (cardCenter - viewportH / 2) / viewportH;

        // Genie pinch: scales inward (down to ~0.86) and pinches horizontally during fast scroll
        const pinchAmount = Math.min(0.14, absV * 0.0022);
        const scaleX = 1 - pinchAmount * 1.15;
        const scaleY = 1 - pinchAmount * 0.75;
        const skewY = Math.max(-2.2, Math.min(2.2, v * 0.032));
        const rotateX = Math.max(-6, Math.min(6, -distFromCenter * absV * 0.12));

        el.style.transform = `perspective(1200px) scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1) rotateX(${rotateX.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [filteredProjects.length, activeFilter]);

  return (
    <>
      <style>{`
        .genie-root {
          background-color: #080808;
          color: #E8E8E6;
          min-height: 100vh;
          position: relative;
        }

        /* FIXED CORNER HUD (MATCHING REFERENCE) */
        .hud-top-left {
          position: fixed;
          top: 24px;
          left: 24px;
          z-index: 50;
          display: flex;
          align-items: center;
          gap: 10px;
          pointer-events: auto;
        }

        .hud-emblem {
          width: 34px;
          height: 34px;
          border: 1px solid rgba(232, 232, 230, 0.55);
          border-radius: 999px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(-32deg);
          font-family: var(--font-mono), monospace;
          font-size: 0.62rem;
          color: #E8E8E6;
          text-decoration: none;
        }

        .hud-brand-text {
          font-family: var(--font-mono), monospace;
          font-size: 0.64rem;
          line-height: 1.35;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #E8E8E6;
        }

        .hud-top-right {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 50;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .hud-nav-btn {
          background: none;
          border: none;
          padding: 1px 0;
          font-family: var(--font-mono), monospace;
          font-size: 0.64rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(232, 232, 230, 0.58);
          cursor: pointer;
          text-align: right;
          transition: color 0.2s ease;
        }

        .hud-nav-btn:hover,
        .hud-nav-btn.active {
          color: #FFFFFF;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        @media (min-width: 900px) {
          .hud-top-left {
            top: 34px;
            left: 38px;
          }
          .hud-top-right {
            top: 34px;
            right: 38px;
          }
        }

        /* CENTER GENIE FEED COLUMN */
        .genie-stream {
          width: 100%;
          max-width: 680px;
          margin: 0 auto;
          padding: 110px 16px 80px;
          display: flex;
          flex-direction: column;
          gap: 32px;
          box-sizing: border-box;
        }

        @media (min-width: 900px) {
          .genie-stream {
            max-width: 620px;
            padding: 44px 0 96px;
            gap: 36px;
          }
        }

        /* FULL-SCREEN ARCHITECTURAL PROJECT PLATE */
        .genie-plate {
          background-color: #E8E8E6;
          color: #111111;
          width: 100%;
          min-height: 84vh;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 0 22px 28px 22px;
          box-sizing: border-box;
          will-change: transform;
          transform-origin: center center;
          position: relative;
        }

        @media (min-width: 900px) {
          .genie-plate {
            min-height: 88vh;
            padding: 0 34px 36px 34px;
          }
        }

        .plate-top-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          width: 100%;
          gap: 16px;
        }

        /* TOP-LEFT BLEEDING MEDIA WINDOW (MATCHING SCREENSHOT) */
        .plate-media-box {
          width: 66%;
          aspect-ratio: 4 / 3;
          background-color: #141414;
          overflow: hidden;
          position: relative;
        }

        @media (min-width: 900px) {
          .plate-media-box {
            width: 58%;
          }
        }

        .plate-index-num {
          font-family: var(--font-serif-display), Georgia, serif;
          font-size: clamp(1.8rem, 3vw, 2.5rem);
          font-weight: 800;
          line-height: 1;
          color: #111111;
          padding-top: 14px;
        }

        /* MIDDLE EDITORIAL DISPLAY TITLE */
        .plate-title-block {
          padding: 28px 0 20px 14%;
        }

        @media (min-width: 900px) {
          .plate-title-block {
            padding: 36px 0 24px 24%;
          }
        }

        .plate-title-link {
          text-decoration: none;
          color: #111111;
          display: inline-block;
        }

        .plate-title {
          font-family: var(--font-serif-display), Georgia, serif;
          font-size: clamp(2.6rem, 5.2vw, 4.35rem);
          font-weight: 900;
          line-height: 0.94;
          letter-spacing: -0.03em;
          margin: 0;
          transition: opacity 0.2s ease;
        }

        .plate-title-link:hover .plate-title {
          opacity: 0.72;
        }

        /* BOTTOM TECHNICAL CAPTION BLOCK */
        .plate-bottom-block {
          padding-left: 14%;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        @media (min-width: 900px) {
          .plate-bottom-block {
            padding-left: 24%;
          }
        }

        .plate-caption {
          font-family: var(--font-mono), monospace;
          font-size: 0.64rem;
          line-height: 1.5;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #262625;
          margin: 0;
          max-width: 340px;
        }

        .plate-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 4px;
        }

        .plate-open-btn {
          font-family: var(--font-mono), monospace;
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #111111;
          text-decoration: none;
          border-bottom: 1.5px solid #111111;
          padding-bottom: 2px;
        }

        .genie-footer {
          text-align: center;
          padding: 24px 16px 48px;
          font-family: var(--font-mono), monospace;
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(232, 232, 230, 0.5);
        }
      `}</style>

      <div className="genie-root">
        {/* TOP-LEFT STUDIO MARK */}
        <header className="hud-top-left">
          <a href="#top" className="hud-emblem" aria-label="Top">
            LL
          </a>
          <div className="hud-brand-text">
            <div>{profile?.name || 'LEO LIU'}</div>
            <div style={{ opacity: 0.65 }}>3D & VISUAL STUDIO</div>
          </div>
        </header>

        {/* TOP-RIGHT CATEGORY SWITCHER */}
        <nav className="hud-top-right" aria-label="Portfolio Categories">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setActiveFilter(f.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hud-nav-btn ${activeFilter === f.id ? 'active' : ''}`}
            >
              {f.label}
            </button>
          ))}
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="hud-nav-btn"
              style={{ marginTop: '10px', textDecoration: 'none' }}
            >
              CONTACT ↗
            </a>
          )}
        </nav>

        {/* FULL-SCREEN GENIE SCROLL STREAM */}
        <main id="top" className="genie-stream">
          {filteredProjects.map((project, idx) => (
            <article
              key={project._id}
              ref={(el) => (cardRefs.current[idx] = el)}
              className="genie-plate"
            >
              {/* TOP ROW: BLEEDING ARTWORK + EDITORIAL NUMBER */}
              <div className="plate-top-row">
                <div className="plate-media-box">
                  <LiquidRevealMedia
                    coverUrl={project.coverUrl}
                    wireframeUrl={project.wireframeUrl}
                    alt={project.title}
                  />
                </div>
                <span className="plate-index-num">{idx + 1}</span>
              </div>

              {/* CENTER: HIGH-CONTRAST EDITORIAL TITLE */}
              <div className="plate-title-block">
                <Link href={`/project/${project.slug}`} className="plate-title-link">
                  <h2 className="plate-title">{project.title}</h2>
                </Link>
              </div>

              {/* BOTTOM: TECHNICAL MONOSPACE SUMMARY + OPTIONAL AUDIO + LINK */}
              <div className="plate-bottom-block">
                <p className="plate-caption">
                  {project.description
                    ? project.description.slice(0, 165) + (project.description.length > 165 ? '...' : '')
                    : `${project.softwareUsed || '3D & VISUAL EFFECTS'} — ${project.year || '2026'}`}
                </p>

                {project.audioUrl && (
                  <audio
                    controls
                    preload="metadata"
                    src={project.audioUrl}
                    style={{ width: '100%', maxWidth: '340px', height: '32px' }}
                  />
                )}

                <div className="plate-actions">
                  <Link href={`/project/${project.slug}`} className="plate-open-btn">
                    OPEN CASE STUDY →
                  </Link>
                  <span style={{ fontFamily: 'var(--font-mono), monospace', fontSize: '0.62rem', color: '#555' }}>
                    {project.softwareUsed} {project.year ? `• ${project.year}` : ''}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </main>

        <footer className="genie-footer">
          © Leo Liu 2026 — All Rights Reserved
        </footer>
      </div>
    </>
  );
}