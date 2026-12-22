import type { SanityImage } from '@/lib/sanity/types';

/** A publication as saved in Sanity. Everything but the title can still be missing. */
export interface Paper {
  /** Missing on built-in papers, which cannot be edited in the dashboard. */
  _id?: string;
  title: string;
  authors?: string[];
  journal?: string;
  year?: number;
  topic?: string;
  abstract?: string;
  link?: string;
  pdfUrl?: string;
  citation?: string;
}

export interface ResearchPost {
  _id: string;
  title: string;
  link: string;
  kind?: string;
  date?: string;
  text?: string;
  image?: SanityImage;
}

export interface Award {
  _id: string;
  title: string;
  institution?: string;
  year?: number;
  text?: string;
  certificate?: SanityImage;
}

export const isWebAddress = (link?: string): link is string => /^https?:\/\//i.test(link ?? '');

/** Whether an author entry, which may include a title or workplace, is the doctor. */
export const isDoctor = (author: string, doctorName: string) =>
  author.toLowerCase().includes(doctorName.trim().toLowerCase());

const LONG_LIST = 6;
const FIRST = 3;

/** The first few authors and always the doctor. `null` marks where names are left out. */
export function shortAuthors(authors: string[], doctorName: string): (string | null)[] {
  if (authors.length <= LONG_LIST) return authors;
  const position = authors.findIndex((author) => isDoctor(author, doctorName));
  const shown = authors.slice(0, FIRST);
  if (position < FIRST) return [...shown, null];
  return [
    ...shown,
    ...(position > FIRST ? [null] : []),
    authors[position],
    ...(position < authors.length - 1 ? [null] : []),
  ];
}

export const toCitation = ({ citation, authors, year, title, journal, link }: Paper) =>
  citation ||
  [authors?.join(', '), year && `(${year})`, title, journal, link]
    .filter(Boolean)
    .map((part) => String(part).replace(/\.$/, ''))
    .join('. ');

const sites: [RegExp, string][] = [
  [/(^|\.)linkedin\.com$/, 'View on LinkedIn'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'Watch on YouTube'],
  [/(^|\.)instagram\.com$/, 'View on Instagram'],
  [/(^|\.)facebook\.com$/, 'View on Facebook'],
];

export function linkLabel(link: string): string {
  try {
    const { hostname } = new URL(link);
    return sites.find(([site]) => site.test(hostname))?.[1] ?? 'Open the page';
  } catch {
    return 'Open the page';
  }
}
