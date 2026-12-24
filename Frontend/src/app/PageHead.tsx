import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findPageMeta, previewImage, siteUrl } from '@/content/pageMeta';
import { useContact } from '@/content/SiteContentProvider';

/** Keeps the title and description right while moving between pages, and tells Google about the clinic. */
export function PageHead() {
  const { pathname } = useLocation();
  const contact = useContact();

  useEffect(() => {
    const page = findPageMeta(pathname);
    const canonical = document.querySelector('link[rel="canonical"]');
    canonical?.setAttribute('href', `${siteUrl}${page?.path ?? pathname}`);
    // Articles and the "not found" page set their own title
    if (!page) return;
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  }, [pathname]);

  const clinic = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: 'Dr. Hassan, General Dentist',
    url: siteUrl,
    image: previewImage,
    telephone: contact.phone,
    email: contact.email,
    hasMap: contact.mapsUrl,
    // Tells Google that these profiles belong to the same dentist
    sameAs: Object.values(contact.socials)
      .filter(Boolean)
      .map((address) => address.split('?')[0]),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${contact.clinicName}, ${contact.fullAddress}`,
      addressLocality: 'Peshawar',
      addressCountry: 'PK',
    },
  };
  return (
    <script
      type="application/ld+json"
      // Escaped so that text from the dashboard can never close the script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(clinic).replace(/</g, '\\u003c') }}
    />
  );
}
