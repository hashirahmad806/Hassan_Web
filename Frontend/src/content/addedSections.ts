import type { SanityImage } from '@/lib/sanity/types';

/** A section the client added in the dashboard. The kinds match studio/schemas/addedSections.ts. */
export interface AddedSection {
  _key: string;
  _type: string;
  heading?: string;
  text?: string;
  place?: string;
  background?: 'light' | 'sand' | 'dark';
  isHidden?: boolean;
  photo?: SanityImage;
  photoSide?: 'left' | 'right';
  photos?: { _key: string; title?: string; photo?: SanityImage }[];
  questions?: { _key: string; title?: string; description?: string }[];
  cards?: { _key: string; title?: string; description?: string; photo?: SanityImage }[];
  link?: string;
  video?: { asset?: { _ref: string } };
  cover?: SanityImage;
  /** Best frame of the uploaded video, picked by the dashboard. */
  autoCover?: SanityImage;
  lastDay?: string;
  buttonText?: string;
  buttonOpens?: string;
  buttonLink?: string;
}

/** Where sections can go on each page, from top to bottom. Without a known place they go last. */
export const sectionPlaces = {
  homePage: ['top', 'concerns', 'services', 'video', 'about', 'journey'],
  aboutPage: ['top', 'middle', 'bottom'],
  servicesPage: ['top', 'middle', 'bottom'],
  galleryPage: ['top', 'bottom'],
  contactPage: ['top', 'middle', 'bottom'],
} as const;
export type PageWithSections = keyof typeof sectionPlaces;

/** The date at the clinic, as 2026-12-31. */
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });

/** Whether a section has anything to show. An unfinished one would leave a gap in the page. */
export function hasSomethingToShow(section: AddedSection): boolean {
  switch (section._type) {
    case 'photosSection':
      return Boolean(section.photos?.some((item) => item.photo?.asset));
    case 'questionsSection':
      return Boolean(section.questions?.some((item) => item.title && item.description));
    case 'cardsSection':
      return Boolean(section.cards?.some((item) => item.title));
    case 'videoSection':
      return Boolean(section.link || section.video?.asset);
    case 'announcementSection':
      return Boolean(section.heading || section.text);
    case 'textPhotoSection':
      return Boolean(section.heading || section.text || section.photo?.asset);
    default:
      return false;
  }
}

export const isVisible = (section: AddedSection) =>
  !section.isHidden &&
  hasSomethingToShow(section) &&
  !(section._type === 'announcementSection' && section.lastDay && section.lastDay < today());

export function sectionsAt(page: PageWithSections, place: string, sections: AddedSection[]) {
  const places: readonly string[] = sectionPlaces[page];
  const last = places[places.length - 1];
  return sections.filter(
    (section) => (places.includes(section.place ?? '') ? section.place : last) === place,
  );
}
