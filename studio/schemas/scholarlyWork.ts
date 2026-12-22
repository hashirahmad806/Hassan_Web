import { BookIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'
import { PaperLinkInput } from '../components/PaperLinkInput'

/** A paper the doctor contributed to, shown on the Research page. */
export const scholarlyWork = defineType({
  name: 'scholarlyWork',
  title: 'Publication',
  type: 'document',
  icon: BookIcon,
  fields: [
    defineField({
      name: 'link',
      title: 'Link to the paper',
      type: 'url',
      description: 'Paste the link that starts with https://doi.org/ and press Fill in details. You can also type everything yourself.',
      components: { input: PaperLinkInput },
      validation: (rule) =>
        rule.custom((link, { document }) =>
          link || document?.pdfFile ? true : 'Add the link to the paper, or upload its PDF below.',
        ),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().error('Add the title of the paper.'),
    }),
    defineField({
      name: 'authors',
      title: 'Authors',
      type: 'array',
      description: 'One name per line, in the same order as in the paper. Your own name must be in the list.',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.required().min(1).error('Add the authors.'),
    }),
    defineField({ name: 'journal', title: 'Journal', type: 'string' }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      description: 'Newest papers are shown first.',
      validation: (rule) =>
        rule
          .required()
          .integer()
          .min(1950)
          .max(new Date().getFullYear() + 1)
          .error('Add the year, for example 2026.'),
    }),
    defineField({
      name: 'topic',
      title: 'Topic',
      type: 'string',
      options: {
        list: [
          'Pediatric & Preventive Dentistry',
          'Orthodontics & Malocclusion Diagnosis',
          'Behavioral Dentistry & Patient Care',
          'Aesthetic Dentistry',
          'Restorative Dentistry',
          'Oral Surgery',
          'Implantology',
          'Prosthodontics',
          'Case Reports',
        ],
      },
    }),
    defineField({
      name: 'abstract',
      title: 'Summary',
      type: 'text',
      rows: 6,
      description: 'Copy the abstract from the paper, or write a few sentences.',
    }),
    defineField({
      name: 'pdfFile',
      title: 'PDF of the paper',
      type: 'file',
      options: { accept: 'application/pdf' },
      description: 'Only upload it if the journal allows you to share it. A link is always fine.',
    }),
    defineField({
      name: 'citation',
      title: 'Citation',
      type: 'text',
      rows: 3,
      description: 'Copied when a visitor presses Copy citation. Leave it empty to have one made for you.',
    }),
  ],
  orderings: [{ name: 'newest', title: 'Newest first', by: [{ field: 'year', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', journal: 'journal', year: 'year' },
    prepare: ({ title, journal, year }) => ({
      title: title || 'Untitled publication',
      subtitle: [year, journal].filter(Boolean).join(' · '),
    }),
  },
})
