// sanity/schemaTypes/project.js
export const project = {
  name: 'project',
  title: 'Projects',
  type: 'document',
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  fields: [
    { name: 'title', title: 'Project Title', type: 'string', validation: (Rule) => Rule.required() },
    {
      name: 'category',
      title: 'Portfolio Category',
      type: 'string',
      options: {
        list: [
          { title: '3D Work', value: '3d' },
          { title: 'Compositing & 2D', value: 'compositing-2d' },
          { title: 'Miscellaneous', value: 'misc' },
        ],
        layout: 'radio',
      },
      initialValue: '3d',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'order',
      title: 'Display Priority / Order',
      type: 'number',
      description: 'Lower numbers appear first (1 = top card)',
      initialValue: 10,
    },
    {
      name: 'slug',
      title: 'Slug (URL path)',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'coverImage',
      title: 'Cover / Shaded Beauty Render (Shown by Default)',
      type: 'image',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'wireframeImage',
      title: 'Wireframe / Topology Render (Optional — Enables Liquid Hover/Touch Reveal)',
      type: 'image',
      description: 'Upload a matching-resolution wireframe pass. Hovering (desktop) or dragging a finger (mobile) will liquid-reveal this layer.',
      options: { hotspot: true },
    },
    { name: 'softwareUsed', title: 'Software / Tools (e.g. Maya, Arnold, ZBrush)', type: 'string' },
    { name: 'year', title: 'Year', type: 'string' },
    { name: 'description', title: 'Editorial Summary / Breakdown Notes', type: 'text' },
    {
      name: 'videoUrl',
      title: 'Embed Video Reel URL (Optional YouTube or Vimeo Link)',
      type: 'url',
    },
    {
      name: 'audioFile',
      title: 'Featured Audio Track (Optional MP3 / WAV)',
      type: 'file',
      options: { accept: 'audio/*' },
    },
    {
      name: 'gallery',
      title: 'Detail Gallery (Stills, Breakdown Passes, Videos, Audio)',
      type: 'array',
      of: [
        {
          type: 'image',
          title: 'Image Still / Render Pass',
          options: { hotspot: true },
          fields: [{ name: 'caption', title: 'Caption / Pass Name', type: 'string' }],
        },
        {
          name: 'videoFile',
          type: 'file',
          title: 'Uploaded Video File (MP4 Turntable / Clip)',
          options: { accept: 'video/*' },
          fields: [
            { name: 'caption', title: 'Caption', type: 'string' },
            { name: 'autoLoop', title: 'Auto-play and loop like a GIF?', type: 'boolean', initialValue: true },
          ],
        },
        {
          name: 'audioItem',
          type: 'file',
          title: 'Uploaded Audio File (MP3 / WAV)',
          options: { accept: 'audio/*' },
          fields: [{ name: 'caption', title: 'Track Title / Audio Note', type: 'string' }],
        },
      ],
    },
  ],
};