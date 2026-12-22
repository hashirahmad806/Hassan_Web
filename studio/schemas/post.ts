import { DocumentTextIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const post = defineType({
  name: 'post',
  title: 'Blog Article',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'write', title: 'Write', default: true },
    { name: 'details', title: 'Web address & date' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'write',
      description: 'For example: 5 signs you may need a root canal',
      validation: (Rule) => Rule.required().error('Add a title.'),
    }),
    defineField({
      name: 'category',
      title: 'Topic',
      type: 'string',
      group: 'write',
      description: 'Visitors can filter your articles by topic.',
      options: {
        list: [
          { title: 'Daily Oral Care', value: 'hygiene' },
          { title: 'Cosmetic Dentistry', value: 'cosmetic' },
          { title: 'Dental Implants', value: 'implants' },
          { title: "Children's Dentistry", value: 'pediatric' },
          { title: 'Dental Emergencies', value: 'emergency' },
          { title: 'Braces & Aligners', value: 'orthodontics' },
        ],
      },
      validation: (Rule) => Rule.required().error('Choose a topic.'),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover photo',
      type: 'image',
      group: 'write',
      description: 'A wide (landscape) photo works best. Use the crop button to choose the important part.',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Describe the photo',
          type: 'string',
          description: 'Read aloud to visitors who cannot see it. For example: Dentist showing a patient how to brush',
          validation: (Rule) =>
            Rule.custom((alt, context) => {
              const image = context.parent as { asset?: unknown } | undefined
              return !image?.asset || alt ? true : 'Add a short description of the photo.'
            }),
        }),
      ],
      validation: (Rule) => Rule.required().assetRequired().error('Add a cover photo.'),
    }),
    defineField({
      name: 'excerpt',
      title: 'Short summary',
      type: 'text',
      rows: 3,
      group: 'write',
      description: 'One or two sentences shown in the list of articles. Up to 220 characters.',
      validation: (Rule) => [
        Rule.required().error('Add a short summary.'),
        Rule.max(220).error('Shorten the summary to 220 characters or fewer.'),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Article',
      type: 'blockContent',
      group: 'write',
      description: 'To add a photo or a tip box, use the Image and Tip box buttons.',
      validation: (Rule) => Rule.required().error('Write the article text.'),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: ['write', 'details'],
      description: 'Click Generate to create this from the title. Do not change it after sharing the article.',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required().error('Click Generate to create the web address.'),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publication date',
      type: 'datetime',
      group: 'details',
      description: 'Choose a future date to keep a published article hidden until then.',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required().error('Choose a publication date.'),
    }),
    defineField({
      name: 'author',
      type: 'reference',
      group: 'details',
      to: [{ type: 'author' }],
      description: 'Optional. Leave empty to show "Dr. Hassan".',
    }),
  ],
  orderings: [
    { title: 'Newest first', name: 'publishedAtDesc', by: [{ field: 'publishedAt', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', media: 'coverImage', date: 'publishedAt' },
    prepare: ({ title, media, date }) => ({
      title: title || 'Untitled article',
      subtitle: date ? new Date(date).toLocaleDateString('en-GB') : 'No date',
      media,
    }),
  },
})
