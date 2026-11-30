// components/CategoryLanding.js
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

const CATEGORIES = [
  {
    id: '3d',
    label: '3D Work',
    index: '01',
    description: 'Character sculpting, hard-surface modeling, rigging, shading, and animation.',
  },
  {
    id: 'compositing-2d',
    label: 'Compositing & 2D',
    index: '02',
    description: 'Visual effects compositing, planar tracking, clean plating, and 2D illustration.',
  },
  {
    id: 'misc',
    label: 'Miscellaneous',
    index: '03',
    description: 'Sound design, DIY camera optics, interactive web, and experimental studies.',
  },
];

export default function CategoryLanding({ profile, groupedProjects }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [activeMobileId, setActiveMobileId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const sectionRefs = useRef({});

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 960);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!isMobile) {
      setActiveMobileId(null);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveMobileId(entry.target.getAttribute('data-cat'));
          }
        });
      },
      { rootMargin: '-30% 0px -30% 0px', threshold: 0.2 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isMobile]);

  return (
    <>
      <style>{`
        .obsidian-landing {
          min-height: 100vh;
          background-color: #080808;
          color: #E8E8E6;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 28px 24px 32px;
          box-sizing: border-box;
          overflow-x: hidden;
        }

        @media (min-width: 960px) {
          .obsidian-landing {
            padding: 36px 48px 36px;
          }
        }

        .top-hud {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1.5rem;
          flex-wrap: wrap;
          z-index: 20;
        }

        .brand-mark {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .emblem-circle {
          width: 36px;
          height: 36px;
          border: 1px solid rgba(232, 232, 230, 0.55);
          border-radius: 999px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(-28deg);
          font-family: var(--font-mono), monospace;
          font-size: 0.65rem;
          color: #E8E8E6;
        }

        .brand-title {
          font-family: var(--font-mono), monospace;
          font-size: 0.72rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin: 0;
          color: #E8E8E6;
        }

        .brand-bio {
          font-family: var(--font-sans), sans-serif;
          font-size: 0.82rem;
          color: #9A9A96;
          margin: 4px 0 0 0;
          max-width: 380px;
          line-height: 1.4;
        }

        .hud-links {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .hud-link {
          font-family: var(--font-mono), monospace;
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(232, 232, 230, 0.7);
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .hud-link:hover {
          color: #FFFFFF;
          text-decoration: underline;
        }

        /* THREE BIG CATEGORY TRIGGERS */
        .three-pillars {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6.5rem;
          padding: 5.5rem 0;
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
        }

        @media (min-width: 960px) {
          .three-pillars {
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            gap: 2.5rem;
            padding: 3rem 0;
          }
        }

        .pillar-card {
          position: relative;
          flex: 1;
          max-width: 420px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          text-decoration: none;
          color: #E8E8E6;
          padding: 2rem 1.25rem;
          cursor: pointer;
        }

        .pillar-index {
          font-family: var(--font-mono), monospace;
          font-size: 0.7rem;
          letter-spacing: 0.14em;
          color: #8E8E8A;
          margin-bottom: 0.6rem;
          position: relative;
          z-index: 10;
        }

        .pillar-heading {
          font-family: var(--font-serif-display), Georgia, serif;
          font-size: clamp(2.1rem, 3.3vw, 3.2rem);
          font-weight: 900;
          line-height: 0.98;
          letter-spacing: -0.03em;
          margin: 0 0 0.85rem 0;
          position: relative;
          z-index: 10;
          background: rgba(8, 8, 8, 0.78);
          backdrop-filter: blur(6px);
          padding: 0.35rem 0.85rem;
          border-radius: 4px;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), color 0.25s ease;
        }

        .pillar-card.is-open .pillar-heading {
          transform: scale(1.04);
          color: #FFFFFF;
        }

        .pillar-desc {
          font-family: var(--font-sans), sans-serif;
          font-size: 0.86rem;
          line-height: 1.5;
          color: #A8A8A2;
          max-width: 310px;
          margin: 0 0 0.75rem 0;
          position: relative;
          z-index: 10;
          background: rgba(8, 8, 8, 0.72);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
        }

        .pillar-count {
          font-family: var(--font-mono), monospace;
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #E8E8E6;
          border-bottom: 1px solid rgba(232, 232, 230, 0.45);
          padding-bottom: 2px;
          position: relative;
          z-index: 10;
        }

        /* FLOATING UNCROPPED CARD FAN */
        .fan-anchor {
          position: absolute;
          top: 42%;
          left: 50%;
          width: 0;
          height: 0;
          pointer-events: none;
          z-index: 2;
        }

        .fan-item {
          position: absolute;
          width: 165px;
          height: 115px;
          border-radius: 4px;
          overflow: hidden;
          border: 1px solid rgba(232, 232, 230, 0.35);
          background-color: #141414;
          box-shadow: 0 18px 36px rgba(0, 0, 0, 0.75);
          top: 0;
          left: 0;
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.45) rotate(0deg);
          transition:
            transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1),
            opacity 0.3s ease;
        }

        .fan-item img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          background-color: #111;
          display: block;
        }

        .pillar-card.is-open .fan-item-0 {
          opacity: 1;
          transform: translate(calc(-50% - 115px), calc(-50% - 92px)) rotate(-14deg) scale(1);
        }

        .pillar-card.is-open .fan-item-1 {
          opacity: 1;
          transform: translate(-50%, calc(-50% - 118px)) rotate(2deg) scale(1.04);
          z-index: 4;
        }

        .pillar-card.is-open .fan-item-2 {
          opacity: 1;
          transform: translate(calc(-50% + 115px), calc(-50% - 88px)) rotate(15deg) scale(1);
        }

        .landing-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          border-top: 1px solid rgba(232, 232, 230, 0.14);
          padding-top: 20px;
          font-family: var(--font-mono), monospace;
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(232, 232, 230, 0.55);
        }
      `}</style>

      <div className="obsidian-landing">
        <header className="top-hud">
          <div className="brand-mark">
            <div className="emblem-circle">LL</div>
            <div>
              <h1 className="brand-title">{profile?.name || 'Leo Liu'} — Studio</h1>
              {profile?.bio && <p className="brand-bio">{profile.bio}</p>}
            </div>
          </div>

          <nav className="hud-links">
            <Link href="/studio" className="hud-link">
              STUDIO BACKEND ↗
            </Link>
            {profile?.email && (
              <a href={`mailto:${profile.email}`} className="hud-link">
                {profile.email}
              </a>
            )}
            {profile?.socials?.map((s, i) => (
              <a key={i} href={s.url} target="_blank" rel="noreferrer" className="hud-link">
                {s.platform} ↗
              </a>
            ))}
          </nav>
        </header>

        <main className="three-pillars">
          {CATEGORIES.map((cat) => {
            const list = groupedProjects[cat.id] || [];
            const previews = list.slice(0, 3);
            const isOpen = isMobile ? activeMobileId === cat.id : hoveredId === cat.id;
            const customSetting = profile?.categorySettings?.find(
              (item) => item.category === cat.id
            );
            const displayDescription = customSetting?.description || cat.description;

            return (
              <Link
                key={cat.id}
                href={`/work/${cat.id}`}
                data-cat={cat.id}
                ref={(el) => (sectionRefs.current[cat.id] = el)}
                className={`pillar-card ${isOpen ? 'is-open' : ''}`}
                onMouseEnter={() => !isMobile && setHoveredId(cat.id)}
                onMouseLeave={() => !isMobile && setHoveredId(null)}
              >
                <div className="fan-anchor" aria-hidden="true">
                  {previews.map((proj, idx) => (
                    <div key={proj._id} className={`fan-item fan-item-${idx}`}>
                      {proj.thumbUrl && <img src={proj.thumbUrl} alt="" />}
                    </div>
                  ))}
                </div>

                <span className="pillar-index">{cat.index}</span>
                <h2 className="pillar-heading">{cat.label}</h2>
                <p className="pillar-desc">{displayDescription}</p>
                <span className="pillar-count">
                  Enter Section ({list.length}) →
                </span>
              </Link>
            );
          })}
        </main>

        <footer className="landing-footer">
          <span>© Leo Liu 2026</span>
          <span>3D • Compositing • 2D</span>
        </footer>
      </div>
    </>
  );
}