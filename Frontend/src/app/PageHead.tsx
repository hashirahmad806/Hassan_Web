import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findPageMeta, previewImage, siteUrl } from '@/content/pageMeta';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { namedTreatments } from '@/content/treatmentGroups';

/** Keeps the title and description right while moving between pages, and tells Google about the clinic. */
export function PageHead() {
  const { pathname } = useLocation();
  const contact = useContact();
  const { treatmentGroups } = usePage('servicesPage');

  useEffect(() => {
    const page = findPageMeta(pathname);
    const canonical = document.querySelector('link[rel="canonical"]');
    canonical?.setAttribute('href', `${siteUrl}${page?.path ?? pathname}`);
    // Articles and the "not found" page set their own title
    if (!page) return;
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  }, [pathname]);

  const profiles = Object.values(contact.socials)
    .filter(Boolean)
    .map((address) => address.split('?')[0]);
  const clinicId = `${siteUrl}/#clinic`;
  const dentistId = `${siteUrl}/#dr-hassan`;
  // Only what visitors can also read on the pages
  const facts = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Dr. Hassan',
        alternateName: 'hassanbds.info',
        url: `${siteUrl}/`,
        publisher: { '@id': clinicId },
      },
      {
        '@type': 'Person',
        '@id': dentistId,
        name: 'Dr. Hassan',
        jobTitle: 'General Dentist',
        url: `${siteUrl}/about`,
        worksFor: { '@id': clinicId },
        // Tells Google that these profiles belong to the same dentist
        sameAs: profiles,
      },
      {
        '@type': 'Dentist',
        '@id': clinicId,
        name: 'Dr. Hassan, General Dentist',
        url: siteUrl,
        image: previewImage,
        telephone: contact.phone,
        email: contact.email,
        hasMap: contact.mapsUrl,
        employee: { '@id': dentistId },
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${contact.clinicName}, ${contact.fullAddress}`,
          addressLocality: 'Peshawar',
          addressCountry: 'PK',
        },
        areaServed: 'Peshawar',
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Dental treatments',
          itemListElement: treatmentGroups
            .flatMap(namedTreatments)
            .map(({ title, description }) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: title, description },
            })),
        },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // Escaped so that text from the dashboard can never close the script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(facts).replace(/</g, '\\u003c') }}
    />
  );
}
