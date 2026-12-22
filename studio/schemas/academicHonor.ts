import { StarIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

/** A degree or award, shown on the Research page. */
export const academicHonor = defineType({
  name: 'academicHonor',
  title: 'Degree or award',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Name of the degree or award',
      type: 'string',
      description: 'Exactly as written on the certificate.',
      validation: (rule) => rule.required().error('Add the name.'),
    }),
    defineField({
      name: 'institution',
      title: 'Given by',
      type: 'string',
      description: 'The university or organisation.',
      validation: (rule) => rule.required().error('Add who gave it.'),
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      description: 'Newest is shown first.',
      validation: (rule) =>
        rule.integer().min(1950).max(new Date().getFullYear()).error('Add the year, for example 2021.'),
    }),
    defineField({ name: 'text', title: 'Short text', type: 'text', rows: 3 }),
    defineField({
      name: 'certificate',
      title: 'Photo of the certificate',
      type: 'image',
      description: 'Visitors can open it. Cover private details first, such as an ID number.',
      options: { hotspot: true, accept: 'image/*' },
      fields: [defineField({ name: 'alt', title: 'Describe the photo', type: 'string' })],
    }),
  ],
  preview: {
    select: { title: 'title', institution: 'institution', year: 'year', media: 'certificate' },
    prepare: ({ title, institution, year, media }) => ({
      title,
      subtitle: [institution, year].filter(Boolean).join(' · '),
      media,
    }),
  },
})
