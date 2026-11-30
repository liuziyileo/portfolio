// app/page.js
import { client, urlFor } from '@/lib/sanity';
import CategoryLanding from '@/components/CategoryLanding';

export const revalidate = 60;

async function getData() {
  const profile = await client.fetch(`*[_type == "profile"][0]`);
  const projects = await client.fetch(
    `*[_type == "project"] | order(coalesce(order, 999) asc, _createdAt desc){
      _id,
      title,
      category,
      coverImage
    }`
  );
  return { profile, projects };
}

export default async function Home() {
  const { profile, projects = [] } = await getData();

  const groupedProjects = {
    '3d': [],
    'compositing-2d': [],
    'misc': [],
  };

  projects.forEach((p) => {
    const cat = p.category && groupedProjects[p.category] ? p.category : '3d';
    groupedProjects[cat].push({
      _id: p._id,
      title: p.title,
      thumbUrl: p.coverImage ? urlFor(p.coverImage).width(800).quality(85).url() : null,
    });
  });

  return <CategoryLanding profile={profile} groupedProjects={groupedProjects} />;
}