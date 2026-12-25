import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { PageName, Pages } from '@/content/pageContent';
import type { AddedSection, PageWithSections } from '@/content/addedSections';
import { toSiteContent, type SavedContent } from '@/content/mergeContent';
import { sanityClient } from '@/lib/sanity/client';
import { onDashboardEdit } from '@/lib/sanity/dashboard';
import { siteContentQuery } from '@/lib/sanity/queries';

export * from '@/content/mergeContent';

/** How long a page waits for saved content before showing the built-in content. */
const MAX_WAIT_MS = 1500;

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

export const useSiteContent = () => useContext(SiteContentContext);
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
