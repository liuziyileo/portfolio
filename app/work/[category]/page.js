// app/work/[category]/page.js
import { client, urlFor } from '@/lib/sanity';
import GenieShowcase from '@/components/GenieShowcase';

export const revalidate = 60;

const CATEGORY_META = {
  '3d': {
    title: '3D Work',
    subtitle: 'Character sculpting, hard-surface modeling, rigging, shading, and animation.',
  },
  'compositing-2d': {
    title: 'Compositing & 2D',
    subtitle: 'Visual effects compositing, planar tracking, clean plating, and 2D illustration.',
  },
  'misc': {
    title: 'Miscellaneous',
    subtitle: 'Sound design, DIY camera optics, interactive web, and experimental studies.',
  },
};

export default async function CategoryPage({ params }) {
  const { category } = await params;
  const meta = CATEGORY_META[category] || { title: 'Works', subtitle: '' };

  const [profile, projects] = await Promise.all([
    client.fetch(`*[_type == "profile"][0]{ categorySettings }`),
    client.fetch(
      `*[_type == "project" && coalesce(category, "3d") == $category] | order(coalesce(order, 999) asc, _createdAt desc){
        _id,
        title,
        year,
        softwareUsed,
        "slug": slug.current,
        coverImage,
        wireframeImage,
        revealPasses[]{
          label,
          image
        },
        "audioUrl": audioFile.asset->url
      }`,
      { category }
    ),
  ]);

  const customSetting = profile?.categorySettings?.find((item) => item.category === category);
  const subtitle = customSetting?.description || meta.subtitle;

  const formatted = projects.map((p) => ({
    _id: p._id,
    title: p.title,
    year: p.year || '',
    softwareUsed: p.softwareUsed || '',
    slug: p.slug || '',
    coverUrl: p.coverImage ? urlFor(p.coverImage).width(1800).quality(90).url() : null,
    wireframeUrl: p.wireframeImage ? urlFor(p.wireframeImage).width(1800).quality(90).url() : null,
    passes: (p.revealPasses || []).map((pass) => ({
      label: pass.label || 'Pass',
      url: pass.image ? urlFor(pass.image).width(1800).quality(90).url() : null,
    })),
    audioUrl: p.audioUrl || null,
  }));

  return (
    <GenieShowcase
      categoryId={category}
      categoryTitle={meta.title}
      categorySubtitle={subtitle}
      projects={formatted}
    />
  );
}