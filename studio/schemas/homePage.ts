import { HomeIcon } from '@sanity/icons'
import { defineType } from 'sanity'
import { line, numbers, paragraph, photo, serviceCards, shortTexts, titledItems } from './fields'

/** One document only: the editable words and photos of the homepage. Empty fields keep the built-in content. */
export const homePage = defineType({
  name: 'homePage',
  title: 'Homepage',
  type: 'document',
  icon: HomeIcon,
  groups: [
    { name: 'top', title: 'Top of page', default: true },
    { name: 'services', title: 'Services' },
    { name: 'philosophy', title: 'Philosophy' },
    { name: 'about', title: 'About' },
    { name: 'journey', title: 'Patient journey' },
    { name: 'banner', title: 'Bottom of page' },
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

    line('servicesHeading', 'Heading', 'services', undefined, 50),
    line('servicesText', 'Text beside the heading', 'services', undefined, 120),
    serviceCards('services', 'Services', 'services'),
    line('servicesNote', 'Line below the services', 'services', undefined, 120),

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
    numbers('aboutStats', 'Numbers on the photo', 'about', 3),

    line('journeyLabel', 'Small line above the heading', 'journey'),
    line('journeyHeading', 'Heading', 'journey'),
    titledItems('journeySteps', 'Four steps', 'journey'),

    line('bannerHeading', 'Heading', 'banner', 'Shown at the bottom of most pages.', 40),
    line('bannerHeadingAccent', 'Heading, gold words (optional)', 'banner', undefined, 30),
    line('bannerButton', 'Button', 'banner', 'Opens the contact page.', 30),
  ],
  preview: { prepare: () => ({ title: 'Homepage' }) },
})
