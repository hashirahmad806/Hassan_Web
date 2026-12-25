import { BookIcon, CommentIcon, DocumentTextIcon, HeartIcon, ImagesIcon, UserIcon } from '@sanity/icons'
import type { ComponentType } from 'react'
import { defineArrayMember, defineField, defineType, type FieldDefinition } from 'sanity'
import { addedSections, hiddenSections } from './addedSections'
import { line, numbers, paragraph, photo, shortTexts, titledItems, webAddress } from './fields'

/**
 * One document per page, holding its words and photos. Empty boxes keep the built-in content.
 * The fields match `builtInPages` in the website; a test there compares the two.
 */
const definePage = (
  name: string,
  title: string,
  path: string,
  icon: ComponentType,
  groups: Record<string, string>,
  fields: FieldDefinition[],
) => ({
  name,
  title,
  path,
  icon,
  schema: defineType({
    name,
    title,
    type: 'document',
    icon,
    groups: Object.entries(groups).map(([group, label], index) => ({ name: group, title: label, default: index === 0 })),
    fields,
    preview: { prepare: () => ({ title }) },
  }),
})

const onlyProven = 'Only add what you can prove, for example with a certificate. Hidden from visitors while empty.'

const journeyItems = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description: `Oldest first. Drag to change the order. ${onlyProven}`,
    of: [
      defineArrayMember({
        type: 'object',
        name: 'step',
        title: 'Year',
        fields: [
          defineField({ name: 'year', title: 'Year', type: 'string', description: 'For example: 2023' }),
          defineField({ name: 'title', title: 'What happened', type: 'string' }),
          defineField({ name: 'description', title: 'Text', type: 'text', rows: 3 }),
        ],
        preview: { select: { title: 'title', subtitle: 'year' } },
      }),
    ],
  })

const credentialItems = (name: string, title: string, group: string, exampleTitle: string, exampleText: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description: onlyProven,
    of: [
      defineArrayMember({
        type: 'object',
        name: 'credential',
        title: 'Entry',
        fields: [
          defineField({ name: 'title', title: 'Title', type: 'string', description: `For example: ${exampleTitle}` }),
          defineField({ name: 'description', title: 'Text', type: 'string', description: `For example: ${exampleText}` }),
        ],
        preview: { select: { title: 'title', subtitle: 'description' } },
      }),
    ],
  })

const smallPhotos = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description: 'Leave the photo empty to keep the one shown now.',
    validation: (rule) => rule.max(4).error('There is room for 4.'),
    of: [
      defineArrayMember({
        type: 'object',
        name: 'smallPhoto',
        title: 'Photo',
        fields: [
          defineField({ name: 'title', title: 'Name below the photo', type: 'string' }),
          defineField({
            name: 'photo',
            title: 'Photo',
            type: 'image',
            options: { hotspot: true, accept: 'image/*' },
            fields: [defineField({ name: 'alt', title: 'Describe the photo', type: 'string' })],
          }),
        ],
        preview: { select: { title: 'title', media: 'photo' } },
      }),
    ],
  })

const treatmentGroups = (name: string, title: string, group: string) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description: 'Open a group to change its treatments. Drag to change the order.',
    of: [
      defineArrayMember({
        type: 'object',
        name: 'treatmentGroup',
        title: 'Group of treatments',
        fields: [
          defineField({ name: 'title', title: 'Name of the group', type: 'string', validation: (rule) => rule.required() }),
          defineField({ name: 'subtitle', title: 'Short introduction', type: 'string' }),
          defineField({
            name: 'treatments',
            title: 'Treatments',
            type: 'array',
            of: [
              defineArrayMember({
                type: 'object',
                name: 'treatment',
                title: 'Treatment',
                fields: [
                  defineField({ name: 'title', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
                  defineField({ name: 'description', title: 'Text', type: 'text', rows: 4 }),
                  defineField({ name: 'benefit', title: 'Main benefit', type: 'string' }),
                ],
                preview: { select: { title: 'title', subtitle: 'description' } },
              }),
            ],
          }),
          defineField({
            name: 'indications',
            title: 'Who it is for',
            type: 'array',
            description: 'For example: Missing teeth',
            of: [defineArrayMember({ type: 'string' })],
          }),
        ],
        preview: { select: { title: 'title', subtitle: 'subtitle' } },
      }),
    ],
  })

const above = 'Small line above the heading'

export const pages = [
  definePage('aboutPage', 'About', '/about', UserIcon, {
    top: 'Top of page',
    career: 'Career',
    credentials: 'Degrees & memberships',
    philosophy: 'How you work',
    added: 'Add a section',
  }, [
    photo('photo', 'Main photo', 'A wide (landscape) photo works best.', 'top'),
    line('label', above, 'top'),
    line('heading', 'Heading', 'top'),
    paragraph('paragraph1', 'First paragraph', 'top', 400),
    paragraph('paragraph2', 'Second paragraph', 'top', 400),

    line('journeyHeading', 'Heading of your career story', 'career'),
    line('journeyText', 'Line below the heading', 'career', undefined, 120),
    journeyItems('journey', 'Years', 'career'),
    line('distinctionsHeading', 'Heading of your distinctions', 'career'),
    titledItems('distinctions', 'Distinctions', 'career', 8, onlyProven),

    line('educationHeading', 'Heading of your education', 'credentials'),
    credentialItems('education', 'Education and training', 'credentials', 'Bachelor of Dental Surgery', 'College and year'),
    line('membershipsHeading', 'Heading of your memberships', 'credentials'),
    credentialItems('memberships', 'Memberships', 'credentials', 'Name of the association', 'Member since 2024'),
    line('researchHeading', 'Heading of the research box', 'credentials'),
    line('researchText', 'Text of the research box', 'credentials', undefined, 160),

    photo('philosophyPhoto', 'Photo', 'A wide (landscape) photo works best.', 'philosophy'),
    line('philosophyLabel', above, 'philosophy'),
    line('philosophyHeading', 'Heading', 'philosophy'),
    paragraph('philosophyParagraph1', 'First paragraph', 'philosophy', 450),
    paragraph('philosophyParagraph2', 'Second paragraph', 'philosophy', 450),

    addedSections('addedSections', 'My sections', 'added', [
      { title: 'After the top photo', value: 'top' },
      { title: 'Before your research', value: 'middle' },
      { title: 'Bottom of the page', value: 'bottom' },
    ]),
  ]),

  definePage('servicesPage', 'Services', '/services', HeartIcon, {
    treatments: 'Treatments',
    top: 'Top of page',
    standards: 'Standards',
    added: 'Add a section',
  }, [
    treatmentGroups('treatmentGroups', 'Treatments', 'treatments'),

    line('heroLabel', above, 'top'),
    line('heroHeading', 'Heading', 'top', undefined, 30),
    line('heroHeadingAccent', 'Heading, gold line', 'top', undefined, 30),
    paragraph('heroText', 'Introduction', 'top', 300),
    numbers('heroStats', 'Numbers', 'top', 3, false),
    smallPhotos('heroPhotos', 'Small photos', 'top'),

    line('standardsLabel', above, 'standards'),
    line('standardsHeading', 'Heading', 'standards'),
    paragraph('standardsText', 'Text', 'standards', 200),
    titledItems('standards', 'Two boxes', 'standards'),
    line('pillarsLabel', 'Dark section: small line', 'standards'),
    line('pillarsHeading', 'Dark section: heading', 'standards'),
    paragraph('pillarsText', 'Dark section: text', 'standards', 200),
    titledItems('pillars', 'Dark section: four points', 'standards'),

    addedSections('addedSections', 'My sections', 'added', [
      { title: 'Before the treatments', value: 'top' },
      { title: 'After the treatments', value: 'middle' },
      { title: 'Bottom of the page', value: 'bottom' },
    ]),
  ]),

  definePage('galleryPage', 'Gallery', '/gallery', ImagesIcon, {
    top: 'Top of page',
    cases: 'Cases',
    reels: 'Videos',
    reviews: 'Reviews',
    banner: 'Bottom banner',
    added: 'Add a section',
  }, [
    line('heroLabel', above, 'top'),
    line('heroHeading', 'Heading', 'top', undefined, 30),
    line('heroHeadingAccent', 'Heading, gold line', 'top', undefined, 30),
    paragraph('heroText', 'Introduction', 'top', 300),
    numbers('heroStats', 'Numbers', 'top', 3, false),
    smallPhotos('heroPhotos', 'Small photos', 'top'),

    line('casesLabel', above, 'cases'),
    line('casesHeading', 'Heading', 'cases'),
    paragraph('casesText', 'Text', 'cases', 300),
    line('approachHeading', 'Heading of the box', 'cases'),
    paragraph('approachText', 'Text of the box', 'cases', 400),

    line('reelsLabel', above, 'reels'),
    line('reelsHeading', 'Heading', 'reels'),
    line('reelsHeadingAccent', 'Heading, gold part', 'reels'),
    paragraph('reelsText', 'Text', 'reels', 300),
    hiddenSections(
      'hiddenVideos',
      'Videos to HIDE (tick = hidden)',
      'reels',
      [
        { title: 'Inside the Treatment Room', value: 'clinic' },
        { title: 'Preventive Care & Oral Hygiene', value: 'checkup' },
        { title: 'Precision at the Chair', value: 'treatment' },
      ],
      'They are shown after your own videos. A tick means visitors do NOT see it. Remove the tick to show it, then press Publish.',
    ),

    line('reviewsLabel', above, 'reviews'),
    line('reviewsHeading', 'Heading', 'reviews'),
    line('reviewsHeadingAccent', 'Heading, gold part', 'reviews'),
    paragraph('reviewsText', 'Text', 'reviews', 300),

    line('bannerLabel', above, 'banner'),
    line('bannerHeading', 'Heading', 'banner'),
    line('bannerHeadingAccent', 'Heading, gold part', 'banner'),
    paragraph('bannerText', 'Text', 'banner', 300),
    titledItems('bannerPoints', 'Three points', 'banner', 3),

    addedSections('addedSections', 'My sections', 'added', [
      { title: 'Before the videos', value: 'top' },
      { title: 'Bottom of the page', value: 'bottom' },
    ]),
  ]),

  definePage('researchPage', 'Research', '/research', BookIcon, {
    top: 'Top of page',
    sections: 'Headings',
    contact: 'Bottom box',
  }, [
    line('label', above, 'top'),
    line('heading', 'Heading', 'top', undefined, 50),
    paragraph('text', 'Introduction', 'top', 250),
    line(
      'authorName',
      'Your name as printed in your papers',
      'top',
      'Your name is shown in bold in every list of authors, so visitors can find you.',
    ),
    webAddress(
      'scholarUrl',
      'Google Scholar profile link',
      'top',
      'Opens from the button at the top of the page. While this box is empty, your current profile is used.',
    ),

    line('publicationsHeading', 'Heading of your publications', 'sections'),
    line('postsHeading', 'Heading of your posts, talks and news', 'sections'),
    line('awardsHeading', 'Heading of your degrees and awards', 'sections'),

    line('contactHeading', 'Heading', 'contact'),
    paragraph('contactText', 'Text', 'contact', 200),
    line('contactButton', 'Button', 'contact', 'Opens the contact page.', 30),
  ]),

  definePage('journalPage', 'Journal', '/journal', DocumentTextIcon, {
    top: 'Top of page',
  }, [
    line('label', above, 'top'),
    line('heading', 'Heading', 'top', undefined, 50),
    line('headingAccent', 'Heading, gold part', 'top', undefined, 30),
    paragraph('text', 'Introduction', 'top', 250),
  ]),

  definePage('contactPage', 'Contact', '/contact', CommentIcon, {
    top: 'Top of page',
    visit: 'First visit',
    location: 'Clinic',
    added: 'Add a section',
  }, [
    line('heroNote', above, 'top'),
    line('heroHeading', 'Heading', 'top', undefined, 30),
    line('heroHeadingAccent', 'Heading, gold line', 'top', undefined, 30),
    paragraph('heroText', 'Introduction', 'top', 300),
    line('heroButton', 'Button', 'top', 'Goes to the booking form.', 35),
    numbers('heroStats', 'Numbers bar', 'top', 4, true),

    line('visitHeading', 'Heading', 'visit'),
    titledItems('visitSteps', 'Steps', 'visit', 3, 'Also shown on the homepage.'),
    paragraph('reviewText', 'Patient quote', 'visit', 300),
    line('reviewAuthor', 'Who said it', 'visit', 'Only use the words of a real patient who agreed to it.'),

    line('locationLabel', above, 'location'),
    line('locationHeading', 'Heading', 'location', 'Also shown on the About page.'),
    paragraph('locationText', 'Text', 'location', 300),
    shortTexts('assurances', 'Promises at the bottom of the page', 'location', 4),

    addedSections('addedSections', 'My sections', 'added', [
      { title: 'Before the booking form', value: 'top' },
      { title: 'After the booking form', value: 'middle' },
      { title: 'Bottom of the page', value: 'bottom' },
    ]),
  ]),
]
