import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  aboutContent,
  ctaContent,
  heroContent,
  clinicLocation,
  siteConfig,
  treatments,
} from '@/content/siteContent';
import { builtInPages, pageNames, type PageName, type Pages } from '@/content/pageContent';
import type { AddedSection, PageWithSections } from '@/content/addedSections';
import { sanityClient } from '@/lib/sanity/client';
import { onDashboardEdit } from '@/lib/sanity/dashboard';
import { siteContentQuery } from '@/lib/sanity/queries';
import type { SanityImage } from '@/lib/sanity/types';

/** How long a page waits for saved content before showing the built-in content. */
const MAX_WAIT_MS = 1500;

/** `_key` is set only on items that come from Sanity. */
export interface StatItem {
  _key?: string;
  value: string;
  label: string;
  sub?: string;
}
export interface TextItem {
  _key?: string;
  title: string;
  description: string;
}
export interface HoursItem {
  _key?: string;
  day: string;
  time: string;
  note?: string;
}

export interface ServiceItem extends TextItem {
  price?: string;
  photo?: SanityImage;
  /** Group of the Services page that the card opens. */
  opens?: string;
}

/** A problem in the patient's words, and the treatment that may help. */
export interface ConcernItem extends TextItem {
  treatment?: string;
  photo?: SanityImage;
  /** Group of the Services page that explains the treatment. */
  opens?: string;
}

const builtInConcerns: ConcernItem[] = [
  {
    title: 'A missing tooth',
    treatment: 'Dental implant',
    description:
      'An implant holds a new, fixed tooth in the gap. Dr. Hassan first checks whether it suits you.',
    opens: 'restorative',
  },
  {
    title: 'Crooked teeth',
    treatment: 'Clear aligners',
    description:
      'Removable clear trays move the teeth little by little into a straighter position.',
    opens: 'orthodontics',
  },
  {
    title: 'Stained teeth',
    treatment: 'Professional whitening',
    description:
      'Whitening can lighten many stains. When it is not enough, thin veneers may be another choice.',
    opens: 'cosmetic',
  },
  {
    title: 'Tooth pain',
    treatment: 'An examination first',
    description:
      'Pain can have several causes, so the tooth needs to be looked at. If your face is swollen or you have a fever, please call instead of sending a message.',
    opens: 'restorative',
  },
  {
    title: 'Bleeding gums',
    treatment: 'Gum treatment',
    description:
      'Bleeding is often an early sign of gum disease. A deep cleaning removes the build-up that irritates the gums.',
    opens: 'preventative',
  },
  {
    title: 'Just a check-up',
    treatment: 'Dental examination',
    description: 'A check-up can find small problems early, when they are easier to treat.',
    opens: 'preventative',
  },
];

/** Where each built-in homepage service leads on the Services page. */
const builtInOpens: Record<string, string> = {
  cosmetic: 'cosmetic',
  implants: 'restorative',
  orthodontics: 'orthodontics',
  general: 'preventative',
};

export const builtInHome = {
  heroPhoto: null as SanityImage | null,
  heroHeading: heroContent.heading as string,
  heroHeadingAccent: heroContent.headingAccent as string,
  heroText: heroContent.description as string,
  heroButton: heroContent.primaryCta as string,
  heroCallButton: heroContent.secondaryCta as string,
  heroStats: [{ value: '3+ years', label: 'Clinical experience' }] as StatItem[],
  concernsHeading: 'What would you like help with?',
  concernsText: 'Choose the closest one. Dr. Hassan confirms what you need after an examination.',
  concerns: builtInConcerns,
  servicesHeading: 'Treatments planned around your smile',
  servicesText: 'Choose a treatment to see what it involves, who it helps and what to expect.',
  services: treatments.map(({ id, title, description }) => ({
    title,
    description,
    opens: builtInOpens[id],
  })) as ServiceItem[],
  servicesNote: 'Not sure which treatment you need? Dr. Hassan can advise you at a consultation.',
  videoHeading: 'See the clinic before you visit',
  videoText: 'Meet Dr. Hassan in a short video.',
  /** Empty until the client adds accreditations he can prove. */
  accreditations: [] as string[],
  aboutPhoto: null as SanityImage | null,
  aboutLabel: aboutContent.label as string,
  aboutHeading: aboutContent.heading as string,
  aboutHeadingAccent: aboutContent.headingAccent as string,
  aboutParagraph1: aboutContent.paragraph1 as string,
  aboutParagraph2: aboutContent.paragraph2 as string,
  aboutStats: [...aboutContent.stats] as StatItem[],
  journeyHeading: 'Your first visit',
  bannerHeading: ctaContent.heading as string,
  /** Optional gold words after the heading. */
  bannerHeadingAccent: '',
  bannerButton: ctaContent.buttonLabel as string,
  addedSections: [] as AddedSection[],
  /** Sections of the homepage that the client switched off. */
  hiddenSections: [] as string[],
};
export type HomeContent = typeof builtInHome;
export const homeFields = Object.keys(builtInHome);

const builtInContact = {
  phone: siteConfig.phone as string,
  whatsapp: siteConfig.whatsapp as string,
  email: siteConfig.email as string,
  address: siteConfig.address as string,
  clinicName: clinicLocation.name,
  fullAddress: clinicLocation.address,
  mapsUrl: clinicLocation.mapsUrl,
  instagram: siteConfig.socials.instagram as string,
  facebook: siteConfig.socials.facebook as string,
  linkedin: siteConfig.socials.linkedin as string,
  /** Empty until the clinic fills it in; each page then keeps its own built-in hours. */
  hours: [] as HoursItem[],
};
type ContactFields = typeof builtInContact;

const webAddressFields = new Set(['mapsUrl', 'instagram', 'facebook', 'linkedin']);

const hasContent = (value: unknown): boolean => {
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.some(hasContent);
  if (value && typeof value === 'object') {
    // A photo counts only once an image has been chosen, not when just its description is filled in
    if ('asset' in value || 'alt' in value) return Boolean((value as { asset?: unknown }).asset);
    return Object.entries(value).some(([key, field]) => !key.startsWith('_') && hasContent(field));
  }
  return false;
};

/** Built-in content, replaced field by field with whatever the client has filled in. */
function withSaved<T extends object>(
  builtIn: T,
  saved: Partial<Record<keyof T, unknown>> | null,
): T {
  const merged = { ...builtIn };
  for (const key of Object.keys(builtIn) as (keyof T)[]) {
    const value = saved?.[key];
    if (!hasContent(value)) continue;
    if (webAddressFields.has(key as string) && !/^https?:\/\//i.test(String(value))) continue;
    merged[key] = (Array.isArray(value) ? value.filter(hasContent) : value) as T[keyof T];
  }
  return merged;
}

type SavedPages = { [Name in PageName]?: Partial<Record<keyof Pages[Name], unknown>> | null };

interface SavedContent extends SavedPages {
  home: Partial<Record<keyof HomeContent, unknown>> | null;
  contact: Partial<Record<keyof ContactFields, unknown>> | null;
}

const toSiteContent = (saved: SavedContent | null) => {
  const contact = withSaved(builtInContact, saved?.contact ?? null);
  return {
    home: withSaved(builtInHome, saved?.home ?? null),
    pages: Object.fromEntries(
      pageNames.map((name) => [name, withSaved<object>(builtInPages[name], saved?.[name] ?? null)]),
    ) as Pages,
    // Same shape as siteConfig, so components can use either
    contact: {
      ...siteConfig,
      ...contact,
      socials: {
        instagram: contact.instagram,
        facebook: contact.facebook,
        linkedin: contact.linkedin,
      },
    },
  };
};

declare global {
  interface Window {
    /** Asked for by index.html while the code was still downloading, see vite/pageMetaPlugin.ts. */
    earlyContent?: Promise<unknown>;
  }
}

const SiteContentContext = createContext({ ...toSiteContent(null), isReady: true });

/** Loads the page text, photos and contact details that the client manages in Sanity. */
export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<SavedContent | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    const show = (content: SavedContent | null) => {
      if (!isCurrent) return;
      if (content) setSaved(content);
      setIsReady(true);
    };
    const timer = setTimeout(() => show(null), MAX_WAIT_MS);
    const ask = () => sanityClient.fetch<SavedContent>(siteContentQuery);
    ((window.earlyContent as Promise<SavedContent> | undefined) ?? ask())
      .catch(ask)
      .then(show)
      .catch(() => show(null))
      .finally(() => clearTimeout(timer));
    const stopLive = onDashboardEdit<SavedContent>(siteContentQuery, {}, show);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
      stopLive();
    };
  }, []);

  const value = useMemo(() => ({ ...toSiteContent(saved), isReady }), [saved, isReady]);
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export const useHomeContent = () => useContext(SiteContentContext).home;
/** Text and photos of one page other than the homepage. */
export const usePage = <Name extends PageName>(name: Name): Pages[Name] =>
  useContext(SiteContentContext).pages[name];
export const useAddedSections = (page: PageWithSections): AddedSection[] => {
  const { home, pages } = useContext(SiteContentContext);
  return page === 'homePage' ? home.addedSections : pages[page].addedSections;
};
export const useContact = () => useContext(SiteContentContext).contact;
/** False only while the first visit is still waiting for saved content. */
export const useSiteContentReady = () => useContext(SiteContentContext).isReady;
