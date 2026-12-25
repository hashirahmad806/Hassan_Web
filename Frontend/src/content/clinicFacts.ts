import { clinicHours } from './clinicHours';
import type { SiteContent } from './mergeContent';
import type { HoursItem } from './mergeContent';
import { previewImage, siteUrl } from './pageMeta';
import { namedTreatments } from './treatmentGroups';

const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const dash = /\s*(?:-|–|—|\bto\b)\s*/i;

function toDays(text: string): string | null {
  if (/^(every ?day|daily)$/i.test(text.trim())) return 'Mo-Su';
  const found = text
    .trim()
    .split(dash)
    .map((day) => days.find((short) => day.toLowerCase().startsWith(short.toLowerCase())));
  return found.length <= 2 && found.every(Boolean) ? found.join('-') : null;
}

function toTime(text: string): string | null {
  const [, hour, minute = '00', half] =
    /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(text.trim()) ?? [];
  if (!hour || Number(hour) > 12) return null;
  const hours = (Number(hour) % 12) + (half.toLowerCase() === 'pm' ? 12 : 0);
  return `${String(hours).padStart(2, '0')}:${minute}`;
}

/** "Mon – Sat, 03:00 PM – 08:00 PM" as "Mo-Sa 15:00-20:00". Leaves out what it does not understand. */
export function openingHours(hours: HoursItem[]): string[] {
  return hours.flatMap(({ day, time }) => {
    const open = time.split(dash).map(toTime);
    const range = toDays(day);
    return range && open.length === 2 && open.every(Boolean) ? [`${range} ${open.join('-')}`] : [];
  });
}

/**
 * Who the dentist is, where he works and what he treats, in the form that Google and AI assistants
 * understand (schema.org). Only what visitors can also read on the pages.
 */
export function clinicFacts({ contact, pages }: Pick<SiteContent, 'contact' | 'pages'>) {
  const { treatmentGroups } = pages.servicesPage;
  const { scholarUrl } = pages.researchPage;
  const profiles = Object.values(contact.socials)
    .filter(Boolean)
    .map((address) => address.split('?')[0]);
  const clinicId = `${siteUrl}/#clinic`;
  const dentistId = `${siteUrl}/#dr-hassan`;
  return {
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
        name: 'Dr. Muhammad Hassan',
        // His papers and his patients use different names for the same dentist
        alternateName: ['Dr. Hassan', 'Muhammad Hassan'],
        jobTitle: 'General Dentist',
        url: `${siteUrl}/about`,
        worksFor: { '@id': clinicId },
        // Tells Google that these profiles belong to the same dentist
        sameAs: [...profiles, scholarUrl],
      },
      {
        '@type': 'Dentist',
        '@id': clinicId,
        name: 'Dr. Hassan, General Dentist',
        url: siteUrl,
        image: previewImage,
        telephone: contact.phone,
        openingHours: openingHours(clinicHours(contact)),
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
}

/** Escaped so that text from the dashboard can never close the script. */
export const factsJson = (content: Pick<SiteContent, 'contact' | 'pages'>) =>
  JSON.stringify(clinicFacts(content)).replace(/</g, '\\u003c');
