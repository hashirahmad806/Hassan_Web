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

export const paragraph = (name: string, title: string, group: string, max: number) =>
  defineField({
    name,
    title,
    type: 'text',
    rows: 4,
    group,
    validation: (rule) => rule.max(max).warning(`Shorter than ${max} letters looks best.`),
  })

export const numbers = (name: string, title: string, group: string, count: number, hasTopLine: boolean) =>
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
