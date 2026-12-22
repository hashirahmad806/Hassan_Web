import { HomeIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

const photo = (name: string, title: string, description: string, group: string) =>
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

const line = (name: string, title: string, group: string, description?: string, max = 80) =>
  defineField({
    name,
    title,
    type: 'string',
    group,
    description,
    validation: (rule) => rule.max(max).warning(`Shorter than ${max} letters looks best.`),
  })

const paragraph = (name: string, title: string, group: string, max: number) =>
  defineField({
    name,
    title,
    type: 'text',
    rows: 4,
    group,
    validation: (rule) => rule.max(max).warning(`Shorter than ${max} letters looks best.`),
  })

const numbers = (name: string, title: string, group: string, count: number, hasTopLine: boolean) =>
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

const titledItems = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    validation: (rule) => rule.max(4).error('There is room for 4.'),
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

const shortTexts = (name: string, title: string, group: string, count: number) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    of: [defineArrayMember({ type: 'string' })],
    validation: (rule) => rule.max(count).error(`There is room for ${count}.`).unique(),
  })

/** One document only: the editable words and photos of the homepage. Empty fields keep the built-in content. */
export const homePage = defineType({
  name: 'homePage',
  title: 'Homepage',
  type: 'document',
  icon: HomeIcon,
  groups: [
    { name: 'top', title: 'Top of page', default: true },
    { name: 'philosophy', title: 'Philosophy' },
    { name: 'about', title: 'About' },
    { name: 'journey', title: 'Patient journey' },
    { name: 'banner', title: 'Bottom banner' },
  ],
  fields: [
    photo(
      'heroPhoto',
      'Main photo',
      'The large photo at the top. An upright (portrait) photo works best. Use the crop button to choose the important part.',
      'top',
    ),
    line('heroHeading', 'Main heading', 'top', undefined, 40),
    line('heroHeadingAccent', 'Main heading, gold line', 'top', undefined, 40),
    paragraph('heroText', 'Introduction', 'top', 260),
    line('heroButton', 'Gold button', 'top', 'Opens the contact page.', 25),
    line('heroCallButton', 'Call button', 'top', 'Calls your phone number.', 25),
    line('heroNote', 'Small note above the heading', 'top', 'For example: Accepting New Patients', 40),
    line('heroPlace', 'Place beside the small note', 'top', undefined, 40),
    line('photoTagLeft', 'Label on the photo, left', 'top', 'For example: In Clinic Today', 25),
    line('photoTagRight', 'Label on the photo, right', 'top', undefined, 25),
    line('doctorName', 'Name on the photo', 'top', undefined, 40),
    line('doctorTitle', 'Job title on the photo', 'top', undefined, 40),
    shortTexts('heroQualifications', 'Qualifications', 'top', 4),
    shortTexts('heroHighlights', 'Highlights', 'top', 3),
    numbers('heroStats', 'Numbers bar', 'top', 4, true),

    line('philosophyLabel', 'Small line above the heading', 'philosophy'),
    line('philosophyHeading', 'Heading', 'philosophy'),
    titledItems('philosophyItems', 'Four points', 'philosophy'),
    shortTexts('accreditations', 'Professional accreditations', 'philosophy', 6),

    photo('aboutPhoto', 'About photo', 'An upright (portrait) photo works best.', 'about'),
    line('aboutLabel', 'Small line above the heading', 'about'),
    line('aboutHeading', 'Heading', 'about'),
    line('aboutHeadingAccent', 'Second line', 'about'),
    paragraph('aboutParagraph1', 'First paragraph', 'about', 400),
    paragraph('aboutParagraph2', 'Second paragraph', 'about', 400),
    numbers('aboutStats', 'Numbers on the photo', 'about', 3, false),

    line('journeyLabel', 'Small line above the heading', 'journey'),
    line('journeyHeading', 'Heading', 'journey'),
    titledItems('journeySteps', 'Four steps', 'journey'),

    line('bannerLabel', 'Small line above the heading', 'banner'),
    line('bannerHeading', 'Heading', 'banner'),
    paragraph('bannerText', 'Text', 'banner', 260),
    line('bannerButton', 'Button', 'banner', 'Opens the contact page.', 30),
  ],
  preview: { prepare: () => ({ title: 'Homepage' }) },
})
