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
      title: 'Primary Wireframe / Topology Render (Optional)',
      type: 'image',
      description: 'Single wireframe pass (still supported). For multiple passes, use Liquid Reveal Passes below.',
      options: { hotspot: true },
    },
    {
      name: 'revealPasses',
      title: 'Multiple Liquid Reveal Passes (Wireframe, Clay, UV, Albedo, etc.)',
      type: 'array',
      description: 'Upload as many matching-resolution render passes as you want for this artwork. Visitors can switch which pass the liquid brush reveals.',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'label',
              title: 'Pass Name (e.g. Wireframe, Clay, UV Grid, Lighting)',
              type: 'string',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'image',
              title: 'Render Pass Image',
              type: 'image',
              options: { hotspot: true },
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: {
              title: 'label',
              media: 'image',
            },
          },
        },
      ],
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
      title: 'Detail Gallery (Stills, Breakdown Passes, Liquid Pairs, Videos, Audio)',
      type: 'array',
      of: [
        {
          type: 'image',
          title: 'Image Still / Render Pass',
          options: { hotspot: true },
          fields: [{ name: 'caption', title: 'Caption / Pass Name', type: 'string' }],
        },
        {
          name: 'liquidPair',
          type: 'object',
          title: 'Interactive Liquid Reveal Shot (Beauty + Wireframe Pair)',
          fields: [
            { name: 'caption', title: 'Caption / Shot Title', type: 'string' },
            {
              name: 'beautyImage',
              title: 'Beauty / Shaded Render',
              type: 'image',
              options: { hotspot: true },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'passes',
              title: 'Wireframe / Breakdown Passes',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    { name: 'label', title: 'Pass Name (e.g. Wireframe, Clay)', type: 'string', initialValue: 'Wireframe' },
                    { name: 'image', title: 'Pass Image', type: 'image', options: { hotspot: true } },
                  ],
                },
              ],
              validation: (Rule) => Rule.min(1),
            },
          ],
          preview: {
            select: {
              title: 'caption',
              media: 'beautyImage',
            },
            prepare({ title, media }) {
              return {
                title: title || 'Liquid Reveal Shot',
                subtitle: 'Interactive Beauty / Topology Liquid Canvas',
                media,
              };
            },
          },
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