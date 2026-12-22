import { ImagesIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

const treatments = [
  { title: 'Veneers', value: 'veneers' },
  { title: 'Teeth Whitening', value: 'whitening' },
  { title: 'Braces & Aligners', value: 'aligners' },
  { title: 'Dental Implants', value: 'implants' },
  { title: 'Composite Bonding', value: 'composite-bonding' },
  { title: 'Crowns & Bridges', value: 'crowns' },
  { title: 'Full Smile Makeover', value: 'full-mouth' },
]

const photo = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: 'image',
    description,
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Describe the photo',
        type: 'string',
        description: 'Read aloud to visitors who cannot see it. For example: Front teeth before veneers',
        validation: (Rule) =>
          Rule.custom((alt, context) => {
            const image = context.parent as { asset?: unknown } | undefined
            return !image?.asset || alt ? true : 'Add a short description of the photo.'
          }),
      }),
    ],
    validation: (Rule) => Rule.required().assetRequired().error(`Add the ${title.toLowerCase()}.`),
  })

export const galleryCase = defineType({
  name: 'galleryCase',
  title: 'Before & After Case',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'caseTitle',
      title: 'Title',
      type: 'string',
      description: 'For example: Upper veneers. Do not include the patient’s name.',
      validation: (Rule) => Rule.required().error('Add a title.'),
    }),
    defineField({
      name: 'procedureCategory',
      title: 'Treatment',
      type: 'string',
      options: { list: treatments },
      validation: (Rule) => Rule.required().error('Choose a treatment.'),
    }),
    photo(
      'beforeImage',
      'Before photo',
      'Only use photos the patient has agreed to share publicly. Anyone can see them once published.',
    ),
    photo('afterImage', 'After photo', 'Use the same angle and lighting as the before photo.'),
    defineField({
      name: 'notes',
      title: 'About the treatment',
      type: 'text',
      rows: 3,
      description: 'Optional. What the patient wanted to change and what you did.',
    }),
    defineField({
      name: 'duration',
      title: 'Time taken',
      type: 'string',
      description: 'Optional. For example: 2 visits over 10 days',
    }),
  ],
  preview: {
    select: { title: 'caseTitle', treatment: 'procedureCategory', media: 'afterImage' },
    prepare: ({ title, treatment, media }) => ({
      title: title || 'Untitled case',
      subtitle: treatments.find((option) => option.value === treatment)?.title,
      media,
    }),
  },
})
