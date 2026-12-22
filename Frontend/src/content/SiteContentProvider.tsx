import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  aboutContent,
  auraStandard,
  ctaContent,
  heroContent,
  journeyContent,
  locationSectionContent,
  siteConfig,
  treatments,
} from '@/content/siteContent';
import { builtInPages, pageNames, type PageName, type Pages } from '@/content/pageContent';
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
  servicesHeading: 'Treatments planned around your smile',
  servicesText: 'Choose a treatment to see what it involves, who it helps and what to expect.',
  services: treatments.map(({ id, title, description }) => ({
    title,
    description,
    opens: builtInOpens[id],
  })) as ServiceItem[],
  servicesNote: 'Not sure which treatment you need? Dr. Hassan can advise you at a consultation.',
  philosophyLabel: 'Our Philosophy',
  philosophyHeading: 'The Aura Standard',
  philosophyItems: auraStandard.map(({ title, description }) => ({
    title,
    description,
  })) as TextItem[],
  /** Empty until the client adds accreditations he can prove. */
  accreditations: [] as string[],
  aboutPhoto: null as SanityImage | null,
  aboutLabel: aboutContent.label as string,
  aboutHeading: aboutContent.heading as string,
  aboutHeadingAccent: aboutContent.headingAccent as string,
  aboutParagraph1: aboutContent.paragraph1 as string,
  aboutParagraph2: aboutContent.paragraph2 as string,
  aboutStats: [...aboutContent.stats] as StatItem[],
  journeyLabel: journeyContent.label as string,
  journeyHeading: journeyContent.heading as string,
  journeySteps: journeyContent.steps.map(({ title, description }) => ({
    title,
    description,
  })) as TextItem[],
  bannerHeading: ctaContent.heading as string,
  /** Optional gold words after the heading. */
  bannerHeadingAccent: '',
  bannerButton: ctaContent.buttonLabel as string,
};
export type HomeContent = typeof builtInHome;
export const homeFields = Object.keys(builtInHome);

const builtInContact = {
  phone: siteConfig.phone as string,
  whatsapp: siteConfig.whatsapp as string,
  email: siteConfig.email as string,
  address: siteConfig.address as string,
  clinicName: locationSectionContent.residence.name,
  fullAddress: locationSectionContent.residence.address,
  mapsUrl: locationSectionContent.actions.googleMapsUrl,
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
    sanityClient
      .fetch<SavedContent>(siteContentQuery)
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
export const useContact = () => useContext(SiteContentContext).contact;
/** False only while the first visit is still waiting for saved content. */
export const useSiteContentReady = () => useContext(SiteContentContext).isReady;
