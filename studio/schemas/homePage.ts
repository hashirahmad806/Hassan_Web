import { HomeIcon } from '@sanity/icons'
import { defineType } from 'sanity'
import { addedSections, hiddenSections } from './addedSections'
import { concernList, line, numbers, paragraph, photo, serviceCards, shortTexts } from './fields'

const builtInSections = [
  { title: 'Help chooser', value: 'concerns' },
  { title: 'Services', value: 'services' },
  { title: 'Video', value: 'video' },
  { title: 'About', value: 'about' },
  { title: 'First visit', value: 'journey' },
]

/** One document only: the editable words and photos of the homepage. Empty fields keep the built-in content. */
export const homePage = defineType({
  name: 'homePage',
  title: 'Homepage',
  type: 'document',
  icon: HomeIcon,
  groups: [
    { name: 'top', title: 'Top of page', default: true },
    { name: 'concerns', title: 'Help chooser' },
    { name: 'services', title: 'Services' },
    { name: 'video', title: 'Video' },
    { name: 'about', title: 'About' },
    { name: 'journey', title: 'First visit' },
    { name: 'banner', title: 'Bottom of page' },
    { name: 'added', title: 'Add a section' },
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
    line('heroCallButton', 'Call button', 'top', 'Your phone number is added after this word.', 25),
    numbers('heroStats', 'Numbers below the photo', 'top', 2),

    line('concernsHeading', 'Heading', 'concerns', undefined, 50),
    line('concernsText', 'Text below the heading', 'concerns', undefined, 120),
    concernList('concerns', 'Problems patients can choose', 'concerns'),

    line('servicesHeading', 'Heading', 'services', undefined, 50),
    line('servicesText', 'Text beside the heading', 'services', undefined, 120),
    serviceCards('services', 'Services', 'services'),
    line('servicesNote', 'Line below the services', 'services', undefined, 120),

    line(
      'videoHeading',
      'Heading',
      'video',
      'The videos come from your Gallery page. The large one changes on every visit.',
      50,
    ),
    line('videoText', 'Text below the heading', 'video', undefined, 120),

    photo('aboutPhoto', 'About photo', 'An upright (portrait) photo works best.', 'about'),
    line('aboutLabel', 'Small line above the heading', 'about'),
    line('aboutHeading', 'Heading', 'about'),
    line('aboutHeadingAccent', 'Second line', 'about'),
    paragraph('aboutParagraph1', 'First paragraph', 'about', 400),
    paragraph('aboutParagraph2', 'Second paragraph', 'about', 400),
    numbers('aboutStats', 'Numbers on the photo', 'about', 3),
    shortTexts('accreditations', 'Professional accreditations', 'about', 6),

    line('journeyHeading', 'Heading', 'journey', 'The steps below it are the ones from your Contact page.', 50),

    line('bannerHeading', 'Heading', 'banner', 'Shown at the bottom of the homepage.', 40),
    line('bannerHeadingAccent', 'Heading, gold words (optional)', 'banner', undefined, 30),
    line('bannerButton', 'Button', 'banner', 'Opens the contact page.', 30),

    addedSections('addedSections', 'My sections', 'added', [
      { title: 'After the top photo', value: 'top' },
      ...builtInSections.map(({ title, value }) => ({ title: `After "${title}"`, value })),
    ]),
    hiddenSections('hiddenSections', 'Sections to HIDE (tick = hidden)', 'added', builtInSections),
  ],
  preview: { prepare: () => ({ title: 'Homepage' }) },
})
