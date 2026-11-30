// app/project/[slug]/page.js
import Link from 'next/link';
import { client, urlFor } from '@/lib/sanity';
import LiquidRevealMedia from '@/components/LiquidRevealMedia';

export const revalidate = 60;

const CATEGORY_LABELS = {
  '3d': '3D Work',
  'compositing-2d': 'Compositing & 2D',
  'misc': 'Miscellaneous',
};

function getEmbedUrl(url) {
  if (!url) return null;
  if (url.includes('youtube.com/shorts/')) return url.replace('youtube.com/shorts/', 'youtube.com/embed/');
  if (url.includes('youtube.com/watch?v=')) return url.replace('watch?v=', 'embed/');
  if (url.includes('youtu.be/')) return url.replace('youtu.be/', 'www.youtube.com/embed/');
  if (url.includes('vimeo.com/')) return url.replace('vimeo.com/', 'player.vimeo.com/video/');
  return url;
}

const projectQuery = `*[_type == "project" && slug.current == $slug][0]{
  title,
  category,
  year,
  softwareUsed,
  description,
  videoUrl,
  coverImage,
  wireframeImage,
  "audioUrl": audioFile.asset->url,
  gallery[]{
    _type,
    caption,
    autoLoop,
    asset->{
      _id,
      url,
      mimeType
    }
  }
}`;

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = await client.fetch(projectQuery, { slug });

  if (!project) {
    return (
      <div style={{ maxWidth: '900px', margin: '80px auto', padding: '0 24px', color: '#E8E8E6' }}>
        <h2>Project Not Found</h2>
        <Link href="/" style={{ textDecoration: 'underline', color: '#E8E8E6' }}>← Back to Index</Link>
      </div>
    );
  }

  const embedUrl = getEmbedUrl(project.videoUrl);
  const categoryKey = project.category || '3d';
  const categoryLabel = CATEGORY_LABELS[categoryKey] || 'Works';
  const coverUrl = project.coverImage ? urlFor(project.coverImage).width(2000).quality(92).url() : null;
  const wireframeUrl = project.wireframeImage ? urlFor(project.wireframeImage).width(2000).quality(92).url() : null;

  return (
    <>
      <style>{`
        .detail-shell {
          width: 100%;
          min-height: 100vh;
          background-color: #080808;
          color: #E8E8E6;
        }

        .detail-container {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 40px 20px 110px;
          box-sizing: border-box;
        }

        @media (min-width: 900px) {
          .detail-container {
            padding: 52px 48px 120px;
          }
        }

        .detail-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 2.25rem;
        }

        .detail-back {
          font-family: var(--font-mono), monospace;
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none;
          border-bottom: 1px solid #E8E8E6;
          padding-bottom: 3px;
          color: #E8E8E6;
        }

        .detail-title {
          font-family: var(--font-serif-display), Georgia, serif;
          font-size: clamp(2.2rem, 4.8vw, 4rem);
          font-weight: 900;
          line-height: 0.98;
          letter-spacing: -0.03em;
          margin: 0 0 0.65rem 0;
        }

        .detail-meta {
          font-family: var(--font-mono), monospace;
          font-size: 0.72rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #9A9A96;
          margin-bottom: 2rem;
        }

        /* COLLAPSIBLE DROPDOWNS */
        .dropdown-stack {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 3rem;
        }

        .detail-dropdown {
          border: 1px solid rgba(232, 232, 230, 0.24);
          background-color: #0E0E0E;
          border-radius: 4px;
          overflow: hidden;
        }

        .detail-dropdown summary {
          list-style: none;
          cursor: pointer;
          padding: 14px 18px;
          font-family: var(--font-mono), monospace;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          display: flex;
          justify-content: space-between;
          align-items: center;
          user-select: none;
        }

        .detail-dropdown summary::-webkit-details-marker {
          display: none;
        }

        .detail-dropdown summary::after {
          content: '+';
          font-size: 1.05rem;
          color: #9A9A96;
        }

        .detail-dropdown[open] summary::after {
          content: '−';
        }

        .dropdown-body {
          padding: 0 18px 18px;
          font-size: 0.95rem;
          line-height: 1.65;
          color: #D2D2CE;
          white-space: pre-line;
          border-top: 1px solid rgba(232, 232, 230, 0.12);
          padding-top: 14px;
        }

        /* UNCROPPED HERO & GALLERY FRAMES */
        .uncropped-hero {
          width: 100%;
          height: clamp(320px, 74vh, 840px);
          border: 1px solid rgba(232, 232, 230, 0.24);
          background-color: #0E0E0E;
          margin-bottom: 3rem;
          overflow: hidden;
        }

        .gallery-stack {
          display: flex;
          flex-direction: column;
          gap: 2.75rem;
        }

        .gallery-item {
          margin: 0;
          border: 1px solid rgba(232, 232, 230, 0.2);
          background-color: #0E0E0E;
          padding: 12px;
        }

        .gallery-item img,
        .gallery-item video {
          width: 100%;
          max-height: 85vh;
          height: auto;
          object-fit: contain;
          display: block;
          margin: 0 auto;
        }
      `}</style>

      <div className="detail-shell">
        <article className="detail-container">
          <div className="detail-topbar">
            <Link href={`/work/${categoryKey}`} className="detail-back">
              ← Back to {categoryLabel}
            </Link>
            <Link href="/studio" className="detail-back">
              Edit in Studio ↗
            </Link>
          </div>

          <h1 className="detail-title">{project.title}</h1>
          <div className="detail-meta">
            {[categoryLabel, project.year, project.softwareUsed].filter(Boolean).join(' • ')}
          </div>

          {/* COLLAPSIBLE DETAIL DROPDOWNS */}
          <div className="dropdown-stack">
            {project.description && (
              <details className="detail-dropdown" open>
                <summary>Project Breakdown & Notes</summary>
                <div className="dropdown-body">{project.description}</div>
              </details>
            )}

            {project.softwareUsed && (
              <details className="detail-dropdown">
                <summary>Tools, Pipeline & Technical Specs</summary>
                <div className="dropdown-body">
                  Software & Pipeline: {project.softwareUsed}
                  {project.year ? `\nYear Completed: ${project.year}` : ''}
                  {wireframeUrl ? '\nTopology View: Interactive Wireframe Liquid Reveal Enabled (Hover or Drag on Hero Frame)' : ''}
                </div>
              </details>
            )}

            {project.audioUrl && (
              <details className="detail-dropdown" open>
                <summary>Featured Audio Track (Direct Browser Playback)</summary>
                <div className="dropdown-body">
                  <audio
                    controls
                    preload="metadata"
                    src={project.audioUrl}
                    style={{ width: '100%', height: '42px' }}
                  />
                </div>
              </details>
            )}
          </div>

          {/* UNCROPPED HERO RENDER (WITH LIQUID WIREFRAME REVEAL IF UPLOADED) */}
          {coverUrl && (
            <div className="uncropped-hero">
              <LiquidRevealMedia
                coverUrl={coverUrl}
                wireframeUrl={wireframeUrl}
                alt={project.title}
              />
            </div>
          )}

          {/* FULL-WIDTH VIDEO REEL */}
          {embedUrl && (
            <div
              style={{
                width: '100%',
                aspectRatio: '16 / 9',
                backgroundColor: '#000',
                border: '1px solid rgba(232,232,230,0.24)',
                marginBottom: '3rem',
                overflow: 'hidden',
              }}
            >
              <iframe
                src={embedUrl}
                title="Project Video"
                style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          )}

          {/* UNCROPPED DETAIL GALLERY */}
          <section className="gallery-stack">
            {project.gallery?.map((item, index) => {
              const isAudio = item._type === 'file' && item.asset?.mimeType?.startsWith('audio/');
              const isVideo = item._type === 'file' && item.asset?.mimeType?.startsWith('video/');

              return (
                <figure key={index} className="gallery-item">
                  {isAudio && item.asset?.url && (
                    <audio controls preload="metadata" src={item.asset.url} style={{ width: '100%', height: '42px' }} />
                  )}

                  {isVideo && item.asset?.url && (
                    <video
                      src={item.asset.url}
                      controls
                      playsInline
                      loop={item.autoLoop}
                      preload="metadata"
                    />
                  )}

                  {item._type === 'image' && item.asset?.url && (
                    <img
                      src={urlFor(item).width(2200).quality(92).url()}
                      alt={item.caption || `Detail ${index + 1}`}
                    />
                  )}

                  {item.caption && (
                    <figcaption
                      style={{
                        fontFamily: 'var(--font-mono), monospace',
                        fontSize: '0.72rem',
                        color: '#9A9A96',
                        marginTop: '10px',
                      }}
                    >
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </section>
        </article>
      </div>
    </>
  );
}