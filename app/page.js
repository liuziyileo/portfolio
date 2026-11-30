// app/page.js
import { client, urlFor } from '@/lib/sanity';
import GenieShowcase from '@/components/GenieShowcase';

export const revalidate = 60;

async function getData() {
  const profile = await client.fetch(`*[_type == "profile"][0]`);
  const projects = await client.fetch(
    `*[_type == "project"] | order(coalesce(order, 999) asc, _createdAt desc){
      _id,
      title,
      category,
      year,
      softwareUsed,
      description,
      "slug": slug.current,
      coverImage,
      wireframeImage,
      "audioUrl": audioFile.asset->url
    }`
  );
  return { profile, projects };
}

export default async function Home() {
  const { profile, projects = [] } = await getData();

  const formattedProjects = projects.map((p) => ({
    _id: p._id,
    title: p.title,
    category: p.category || '3d',
    year: p.year || '',
    softwareUsed: p.softwareUsed || '',
    description: p.description || '',
    slug: p.slug || '',
    coverUrl: p.coverImage
      ? urlFor(p.coverImage).width(1400).quality(90).url()
      : null,
    wireframeUrl: p.wireframeImage
      ? urlFor(p.wireframeImage).width(1400).quality(90).url()
      : null,
    audioUrl: p.audioUrl || null,
  }));

  return <GenieShowcase profile={profile} projects={formattedProjects} />;
}