import {
  BellIcon,
  HelpCircleIcon,
  ImageIcon,
  ImagesIcon,
  PlayIcon,
  ThLargeIcon,
} from '@sanity/icons'
import type { ComponentType } from 'react'
import { defineArrayMember, defineField, type FieldDefinition } from 'sanity'
import { autoCover } from './autoCover'

/**
 * Ready-made sections that the client can add to a page. The website draws them in its own style
 * (Frontend/src/components/sections/AddedSections.tsx), so the design always matches.
 */

export interface Place {
  title: string
  value: string
}

const heading = (example: string) =>
  defineField({
    name: 'heading',
    title: 'Heading',
    type: 'string',
    description: `For example: ${example}`,
    validation: (rule) => rule.max(60).warning('Shorter than 60 letters looks best.'),
  })

const text = (max = 500) =>
  defineField({
    name: 'text',
    title: 'Text',
    type: 'text',
    rows: 4,
    validation: (rule) => rule.max(max).warning(`Shorter than ${max} letters looks best.`),
  })

const image = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'image',
    description,
    options: { hotspot: true, accept: 'image/*' },
    fields: [
      defineField({
        name: 'alt',
        title: 'Describe the photo',
        type: 'string',
        description: 'Read aloud to visitors who cannot see it.',
      }),
    ],
  })

const button = [
  defineField({
    name: 'buttonText',
    title: 'Button (optional)',
    type: 'string',
    description: 'For example: Book now. Leave empty for no button.',
    validation: (rule) => rule.max(30).warning('Shorter than 30 letters looks best.'),
  }),
  defineField({
    name: 'buttonOpens',
    title: 'What the button opens',
    type: 'string',
    initialValue: '/contact',
    options: {
      list: [
        { title: 'Contact page', value: '/contact' },
        { title: 'WhatsApp', value: 'whatsapp' },
        { title: 'Services page', value: '/services' },
        { title: 'About page', value: '/about' },
        { title: 'Gallery page', value: '/gallery' },
        { title: 'Research page', value: '/research' },
        { title: 'Journal page', value: '/journal' },
        { title: 'Another website', value: 'link' },
      ],
    },
    hidden: ({ parent }) => !parent?.buttonText,
  }),
  defineField({
    name: 'buttonLink',
    title: 'Web address',
    type: 'url',
    hidden: ({ parent }) => !parent?.buttonText || parent?.buttonOpens !== 'link',
    validation: (rule) =>
      rule.uri({ scheme: ['https', 'http'] }).error('Paste the full link, starting with https://'),
  }),
]

/** One kind of section: its own boxes, then the settings that every kind has. */
const kind = (
  places: Place[],
  name: string,
  title: string,
  icon: ComponentType,
  fields: FieldDefinition[],
  media?: string,
) =>
  defineArrayMember({
    type: 'object',
    name,
    title,
    icon,
    fields: [
      ...fields,
      defineField({
        name: 'place',
        title: 'Where on the page',
        type: 'string',
        initialValue: places[places.length - 1].value,
        options: { list: places },
      }),
      defineField({
        name: 'background',
        title: 'Background',
        type: 'string',
        initialValue: 'light',
        options: {
          list: [
            { title: 'Light', value: 'light' },
            { title: 'Sand', value: 'sand' },
            { title: 'Dark', value: 'dark' },
          ],
          layout: 'radio',
          direction: 'horizontal',
        },
      }),
      defineField({
        name: 'isHidden',
        title: 'Hide from visitors',
        type: 'boolean',
        description: 'Keeps the section here so you can show it again later.',
        initialValue: false,
      }),
    ],
    preview: {
      select: { heading: 'heading', text: 'text', isHidden: 'isHidden', ...(media && { media }) },
      prepare: ({ heading, text, isHidden, media }) => ({
        title: heading || text || title,
        subtitle: isHidden ? `${title} · Hidden` : title,
        media: media ?? icon,
      }),
    },
  })

export const addedSections = (name: string, title: string, group: string, places: Place[]) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description:
      'Press "Add a section" and choose a kind. Drag to change the order of sections in the same place.',
    of: [
      kind(
        places,
        'textPhotoSection',
        'Text with a photo',
        ImageIcon,
        [
          heading('Care for children'),
          text(700),
          image('photo', 'Photo'),
          defineField({
            name: 'photoSide',
            title: 'Photo on the',
            type: 'string',
            initialValue: 'right',
            options: {
              list: [
                { title: 'Left', value: 'left' },
                { title: 'Right', value: 'right' },
              ],
              layout: 'radio',
              direction: 'horizontal',
            },
          }),
          ...button,
        ],
        'photo',
      ),
      kind(places, 'photosSection', 'Row of photos', ImagesIcon, [
        heading('A look inside the clinic'),
        text(300),
        defineField({
          name: 'photos',
          title: 'Photos',
          type: 'array',
          description: 'Two to eight photos. Only show patients who agreed to it.',
          validation: (rule) => rule.max(8).error('There is room for 8.'),
          of: [
            defineArrayMember({
              type: 'object',
              name: 'sectionPhoto',
              title: 'Photo',
              fields: [
                image('photo', 'Photo'),
                defineField({ name: 'title', title: 'Words below the photo (optional)', type: 'string' }),
              ],
              preview: { select: { title: 'title', media: 'photo' } },
            }),
          ],
        }),
      ]),
      kind(places, 'questionsSection', 'Questions and answers', HelpCircleIcon, [
        heading('Questions patients ask'),
        text(300),
        defineField({
          name: 'questions',
          title: 'Questions',
          type: 'array',
          validation: (rule) => rule.max(12).error('There is room for 12.'),
          of: [
            defineArrayMember({
              type: 'object',
              name: 'question',
              title: 'Question',
              fields: [
                defineField({
                  name: 'title',
                  title: 'Question',
                  type: 'string',
                  description: 'For example: Does whitening hurt?',
                }),
                defineField({ name: 'description', title: 'Answer', type: 'text', rows: 4 }),
              ],
              preview: { select: { title: 'title', subtitle: 'description' } },
            }),
          ],
        }),
      ]),
      kind(places, 'cardsSection', 'Cards', ThLargeIcon, [
        heading('New at the clinic'),
        text(300),
        defineField({
          name: 'cards',
          title: 'Cards',
          type: 'array',
          validation: (rule) => rule.max(6).error('There is room for 6.'),
          of: [
            defineArrayMember({
              type: 'object',
              name: 'card',
              title: 'Card',
              fields: [
                defineField({ name: 'title', title: 'Title', type: 'string' }),
                defineField({ name: 'description', title: 'Text', type: 'text', rows: 3 }),
                image('photo', 'Photo (optional)'),
              ],
              preview: { select: { title: 'title', subtitle: 'description', media: 'photo' } },
            }),
          ],
        }),
        ...button,
      ]),
      kind(
        places,
        'videoSection',
        'Video',
        PlayIcon,
        [
          heading('How a cleaning works'),
          text(300),
          defineField({
            name: 'link',
            title: 'Video link',
            type: 'url',
            description:
              'Paste the link from Instagram, YouTube, TikTok or Facebook. The video must be public.',
            validation: (rule) =>
              rule.uri({ scheme: ['https', 'http'] }).error('Paste the full link, starting with https://'),
          }),
          defineField({
            name: 'video',
            title: 'Or a video file',
            type: 'file',
            description: 'An MP4 under 50 MB.',
            options: { accept: 'video/mp4' },
          }),
          image('cover', 'Cover photo (optional)', 'Leave it empty and one is chosen for you.'),
          autoCover('cover'),
        ],
        'cover',
      ),
      kind(places, 'announcementSection', 'Announcement', BellIcon, [
        heading('Closed for Eid'),
        text(300),
        defineField({
          name: 'lastDay',
          title: 'Last day to show it (optional)',
          type: 'date',
          description: 'It disappears by itself after this day.',
          options: { dateFormat: 'D MMMM YYYY' },
        }),
        ...button,
      ]),
    ],
  })

/** Lets the client switch off sections that came with the website. */
export const hiddenSections = (
  name: string,
  title: string,
  group: string,
  sections: Place[],
  description = 'A tick means visitors do NOT see the section. Remove the tick to show it, then press Publish. Its words are kept.',
) =>
  defineField({
    name,
    title,
    type: 'array',
    group,
    description,
    of: [defineArrayMember({ type: 'string' })],
    options: { list: sections },
  })
