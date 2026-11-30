// sanity/schemaTypes/profile.js
export const profile = {
  name: 'profile',
  title: 'Profile & Category Descriptions',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Studio / Display Name',
      type: 'string',
      initialValue: 'Leo Liu',
    },
    {
      name: 'bio',
      title: 'Short Bio / Tagline',
      type: 'text',
      rows: 3,
    },
    {
      name: 'email',
      title: 'Contact Email',
      type: 'string',
    },
    {
      name: 'socials',
      title: 'Social Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'platform', title: 'Platform (e.g. Instagram, ArtStation, LinkedIn)', type: 'string' },
            { name: 'url', title: 'URL', type: 'url' },
          ],
        },
      ],
    },
    {
      name: 'categorySettings',
      title: 'Category Descriptions (3D, Compositing & 2D, Misc)',
      type: 'array',
      description: 'Customize the subtitle description shown under each of the 3 main sections.',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'category',
              title: 'Category',
              type: 'string',
              options: {
                list: [
                  { title: '3D Work', value: '3d' },
                  { title: 'Compositing & 2D', value: 'compositing-2d' },
                  { title: 'Miscellaneous', value: 'misc' },
                ],
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'description',
              title: 'Section Description',
              type: 'text',
              rows: 2,
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: {
              title: 'category',
              subtitle: 'description',
            },
          },
        },
      ],
    },
  ],
};