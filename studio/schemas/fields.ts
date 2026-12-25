import { defineArrayMember, defineField } from 'sanity'

/** Boxes shared by the forms of all pages. */

export const photo = (name: string, title: string, description: string, group: string) =>
  defineField({
    name,
    title,
    type: 'image',
    group,
    description,
    options: { hotspot: true, accept: 'image/*' },
    fields: [
      defineField({
        name: 'alt',
        title: 'Describe the photo',
        type: 'string',
        description: 'Read aloud to visitors who cannot see it. For example: Dr. Hassan in his clinic',
      }),
    ],
  })

export const line = (name: string, title: string, group: string, description?: string, max = 80) =>
  defineField({
    name,
    title,
    type: 'string',
    group,
    description,
    validation: (rule) => rule.max(max).warning(`Shorter than ${max} letters looks best.`),
  })

export const webAddress = (name: string, title: string, group: string, description: string) =>
  defineField({ name, title, type: 'url', group, description })

export const paragraph = (name: string, title: string, group: string, max: number) =>
  defineField({
    name,
    title,
    type: 'text',
    rows: 4,
    group,
    validation: (rule) => rule.max(max).warning(`Shorter than ${max} letters looks best.`),
  })

export const numbers = (name: string, title: string, group: string, count: number, hasTopLine = false) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description: 'Only use numbers that are true and that you can prove.',
    validation: (rule) => rule.max(count).error(`There is room for ${count}.`),
    of: [
      defineArrayMember({
        type: 'object',
        name: 'stat',
        title: 'Number',
        fields: [
          defineField({ name: 'value', title: 'Number', type: 'string', description: 'For example: 3+' }),
          defineField({ name: 'label', title: 'What it counts', type: 'string', description: 'For example: Years' }),
          ...(hasTopLine
            ? [defineField({ name: 'sub', title: 'Small text above', type: 'string' })]
            : []),
        ],
        preview: { select: { title: 'value', subtitle: 'label' } },
      }),
    ],
  })

export const titledItems = (name: string, title: string, group: string, count = 4, description?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description,
    validation: (rule) => rule.max(count).error(`There is room for ${count}.`),
    of: [
      defineArrayMember({
        type: 'object',
        name: 'item',
        title: 'Item',
        fields: [
          defineField({ name: 'title', title: 'Title', type: 'string' }),
          defineField({ name: 'description', title: 'Text', type: 'text', rows: 3 }),
        ],
        preview: { select: { title: 'title', subtitle: 'description' } },
      }),
    ],
  })

export const shortTexts = (name: string, title: string, group: string, count: number) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    of: [defineArrayMember({ type: 'string' })],
    validation: (rule) => rule.max(count).error(`There is room for ${count}.`).unique(),
  })

const serviceGroups = [
  { title: 'Restorative', value: 'restorative' },
  { title: 'Cosmetic', value: 'cosmetic' },
  { title: 'Preventative', value: 'preventative' },
  { title: 'Orthodontics', value: 'orthodontics' },
  { title: 'Oral surgery', value: 'surgical' },
]

/** Problems in the patient's words. Choosing one shows the treatment that may help. */
export const concernList = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description: 'Use the words your patients use. An even number looks best. Drag to change the order.',
    validation: (rule) => rule.max(8).error('There is room for 8.'),
    of: [
      defineArrayMember({
        type: 'object',
        name: 'concern',
        title: 'Problem',
        fields: [
          defineField({
            name: 'title',
            title: 'Problem',
            type: 'string',
            description: 'For example: Crooked teeth. It is also written in the WhatsApp message.',
            validation: (rule) => [
              rule.required(),
              rule.max(28).warning('Shorter than 28 letters looks best.'),
            ],
          }),
          defineField({
            name: 'treatment',
            title: 'Treatment that may help',
            type: 'string',
            description: 'For example: Clear aligners',
          }),
          defineField({
            name: 'description',
            title: 'Short explanation',
            type: 'text',
            rows: 3,
            validation: (rule) => rule.max(180).warning('Shorter than 180 letters looks best.'),
          }),
          defineField({
            name: 'photo',
            title: 'Photo',
            type: 'image',
            description: 'Leave empty to keep the photo shown now.',
            options: { hotspot: true, accept: 'image/*' },
            fields: [defineField({ name: 'alt', title: 'Describe the photo', type: 'string' })],
          }),
          defineField({
            name: 'opens',
            title: 'What the link opens',
            type: 'string',
            description: 'The part of your Services page that explains it. Leave empty for the whole page.',
            options: { list: serviceGroups },
          }),
        ],
        preview: { select: { title: 'title', subtitle: 'treatment' } },
      }),
    ],
  })

/** The treatments on the homepage. Each one opens a group on the Services page. */
export const serviceCards = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description: 'The first one is shown large. Drag to change the order.',
    validation: (rule) => rule.max(4).error('There is room for 4.'),
    of: [
      defineArrayMember({
        type: 'object',
        name: 'service',
        title: 'Service',
        fields: [
          defineField({ name: 'title', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
          defineField({
            name: 'photo',
            title: 'Photo',
            type: 'image',
            description: 'Leave empty to keep the photo shown now.',
            options: { hotspot: true, accept: 'image/*' },
            fields: [defineField({ name: 'alt', title: 'Describe the photo', type: 'string' })],
          }),
          defineField({
            name: 'description',
            title: 'Text',
            type: 'text',
            rows: 3,
            validation: (rule) => rule.max(120).warning('Shorter than 120 letters looks best.'),
          }),
          defineField({
            name: 'price',
            title: 'Price (optional)',
            type: 'string',
            description: 'For example: From Rs 5,000. Leave empty to show no price.',
          }),
          defineField({
            name: 'opens',
            title: 'What it opens',
            type: 'string',
            description: 'The part of your Services page visitors see when they click. Leave empty for the whole page.',
            options: { list: serviceGroups },
          }),
        ],
        preview: { select: { title: 'title', subtitle: 'description', media: 'photo' } },
      }),
    ],
  })
