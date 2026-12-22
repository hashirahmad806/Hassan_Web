import { LinkIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

/** A LinkedIn post, talk or news item, shown on the Research page as a card that opens the original. */
export const researchPost = defineType({
  name: 'researchPost',
  title: 'Post, talk or news',
  type: 'document',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'link',
      title: 'Link',
      type: 'url',
      description: 'On LinkedIn, press the three dots on your post, then Copy link to post. Any other web address works too.',
      validation: (rule) => rule.required().error('Paste the link.'),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'LinkedIn does not share the text of your post, so write what it is about.',
      validation: (rule) => [
        rule.required().error('Add a title.'),
        rule.max(120).warning('Shorter than 120 letters looks best.'),
      ],
    }),
    defineField({
      name: 'kind',
      title: 'What is it?',
      type: 'string',
      initialValue: 'LinkedIn post',
      options: {
        // Written out in full: from a plain list the dashboard would show "Linkedin post".
        list: ['LinkedIn post', 'Talk or conference', 'News or interview', 'Video', 'Other'].map((kind) => ({
          title: kind,
          value: kind,
        })),
        layout: 'radio',
      },
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      description: 'Newest is shown first.',
      options: { dateFormat: 'D MMMM YYYY' },
      initialValue: () => new Date().toISOString().slice(0, 10),
    }),
    defineField({
      name: 'text',
      title: 'Short text',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(300).warning('Shorter than 300 letters looks best.'),
    }),
    defineField({
      name: 'image',
      title: 'Photo',
      type: 'image',
      description: 'A wide (landscape) photo works best.',
      options: { hotspot: true, accept: 'image/*' },
      fields: [defineField({ name: 'alt', title: 'Describe the photo', type: 'string' })],
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'kind', media: 'image' } },
})
