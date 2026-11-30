// app/project/[slug]/page.js
import Image from 'next/image';
import Link from 'next/link';
import { client, urlFor } from '@/lib/sanity';
import LiquidRevealMedia from '@/components/LiquidRevealMedia';

export const revalidate = 60;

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
  const coverUrl = project.coverImage ? urlFor(project.coverImage).width(1800).quality(90).url() : null;
  const wireframeUrl = project.wireframeImage ? urlFor(project.wireframeImage).width(1800).quality(90).url() : null;

  return (
    <div style={{ width: '100%', backgroundColor: '#080808', color: '#E8E8E6', minHeight: '100vh' }}>
      <article
        style={{
          width: '100%',
          maxWidth: '1160px',
          margin: '0 auto',
          padding: '48px 24px 120px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ marginBottom: '2.5rem' }}>
          <Link
            href="/"
            style={{
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '0.72rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              borderBottom: '1px solid #E8E8E6',
              paddingBottom: '3px',
              color: '#E8E8E6',
            }}
          >
            ← Back to Index
          </Link>
        </div>

        {/* HEADER */}
        <header style={{ borderBottom: '1px solid rgba(232,232,230,0.2)', paddingBottom: '2rem', marginBottom: '3rem' }}>
          <h1
            style={{
              fontFamily: 'var(--font-serif-display), Georgia, serif',
              fontSize: 'clamp(2.4rem, 5vw, 4.2rem)',
              fontWeight: 900,
              margin: '0 0 0.75rem 0',
              letterSpacing: '-0.03em',
              lineHeight: 0.96,
            }}
          >
            {project.title}
          </h1>
          <div
            style={{
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '0.72rem',
              color: '#9A9A96',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '1.25rem',
            }}
          >
            {project.year && <span>{project.year}</span>}
            {project.year && project.softwareUsed && <span> • </span>}
            {project.softwareUsed && <span>{project.softwareUsed}</span>}
          </div>
          {project.description && (
            <p style={{ fontSize: '1rem', lineHeight: '1.65', color: '#D0D0CC', whiteSpace: 'pre-line', margin: 0, maxWidth: '820px' }}>
              {project.description}
            </p>
          )}

          {project.audioUrl && (
            <div style={{ marginTop: '1.75rem', maxWidth: '520px' }}>
              <audio
                controls
                preload="metadata"
                src={project.audioUrl}
                style={{ width: '100%', height: '38px' }}
              />
            </div>
          )}
        </header>

        {/* INTERACTIVE TOPOLOGY HERO IF WIREFRAME UPLOADED */}
        {wireframeUrl && coverUrl && (
          <div
            style={{
              width: '100%',
              aspectRatio: '16 / 10',
              border: '1px solid rgba(232,232,230,0.25)',
              marginBottom: '3.5rem',
              overflow: 'hidden',
            }}
          >
            <LiquidRevealMedia
              coverUrl={coverUrl}
              wireframeUrl={wireframeUrl}
              alt={project.title}
            />
          </div>
        )}

        {/* VIDEO REEL */}
        {embedUrl && (
          <div
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              backgroundColor: '#111',
              border: '1px solid rgba(232,232,230,0.2)',
              marginBottom: '3.5rem',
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

        {/* DETAIL GALLERY */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {project.gallery?.map((item, index) => {
            const isAudio = item._type === 'file' && item.asset?.mimeType?.startsWith('audio/');
            const isVideo = item._type === 'file' && item.asset?.mimeType?.startsWith('video/');

            return (
              <figure
                key={index}
                style={{
                  margin: 0,
                  border: '1px solid rgba(232,232,230,0.18)',
                  padding: '12px',
                  background: '#111111',
                }}
              >
                {isAudio && item.asset?.url && (
                  <audio controls preload="metadata" src={item.asset.url} style={{ width: '100%', height: '40px' }} />
                )}

                {isVideo && item.asset?.url && (
                  <video
                    src={item.asset.url}
                    controls={!item.autoLoop}
                    autoPlay={item.autoLoop}
                    loop={item.autoLoop}
                    muted={item.autoLoop}
                    playsInline
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />
                )}

                {item._type === 'image' && item.asset && (
                  <Image
                    src={urlFor(item).width(2000).url()}
                    alt={item.caption || `Detail ${index + 1}`}
                    width={2000}
                    height={1200}
                    style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'contain' }}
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
  );
}