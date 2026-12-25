import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { factsJson } from '@/content/clinicFacts';
import { findPageMeta, siteUrl } from '@/content/pageMeta';
import { useSiteContent } from '@/content/SiteContentProvider';

/** Keeps the title and description right while moving between pages, and tells Google about the clinic. */
export function PageHead() {
  const { pathname } = useLocation();
  const { contact, pages } = useSiteContent();

  useEffect(() => {
    const page = findPageMeta(pathname);
    const canonical = document.querySelector('link[rel="canonical"]');
    canonical?.setAttribute('href', `${siteUrl}${page?.path ?? pathname}`);
    // Articles and the "not found" page set their own title
    if (!page) return;
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  }, [pathname]);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: factsJson({ contact, pages }) }}
    />
  );
}
