import { StarIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Patient Review',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'patientName',
      title: 'Patient name',
      type: 'string',
      description: 'Use initials if the patient prefers. For example: Ayesha K.',
      validation: (Rule) => Rule.required().error("Add the patient's name or initials."),
    }),
    defineField({
      name: 'quote',
      title: 'Review',
      type: 'text',
      rows: 4,
      description: "The patient's own words, shared with their permission.",
      validation: (Rule) => Rule.required().error('Add the review.'),
    }),
    defineField({
      name: 'rating',
      title: 'Star rating',
      type: 'number',
      options: { list: [5, 4, 3, 2, 1], layout: 'radio', direction: 'horizontal' },
      initialValue: 5,
      validation: (Rule) => Rule.required().min(1).max(5).integer().error('Choose 1 to 5 stars.'),
    }),
    defineField({
      name: 'procedure',
      title: 'Treatment',
      type: 'string',
      description: 'Optional. For example: Dental implant',
    }),
    defineField({
      name: 'verifiedPatient',
      title: 'Show the "Verified Patient" badge',
      type: 'boolean',
      description: 'Turn on only if this person was treated at your clinic.',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Position',
      type: 'number',
      description: 'Lower numbers appear first.',
      initialValue: 10,
    }),
  ],
  orderings: [{ title: 'Position', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'patientName', rating: 'rating', procedure: 'procedure' },
    prepare: ({ title, rating, procedure }) => ({
      title: title || 'Unnamed patient',
      subtitle: ['★'.repeat(rating || 0), procedure].filter(Boolean).join(' · '),
    }),
  },
})
