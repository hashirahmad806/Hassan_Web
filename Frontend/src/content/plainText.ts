import { isVisible, type AddedSection } from './addedSections';
import { factsJson } from './clinicFacts';
import { clinicHours } from './clinicHours';
import type { Paper } from '@/lib/research';
import type { SiteContent, TextItem } from './mergeContent';
import { pageMeta } from './pageMeta';
import { builtInPapers } from './scholarlyContent';
import { namedTreatments } from './treatmentGroups';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tag = (name: string, ...parts: (string | undefined)[]) => {
  const text = parts.filter(Boolean).join(' ');
  return text && `<${name}>${escape(text)}</${name}>`;
};
const link = (address: string, text: string) => `<a href="${escape(address)}">${escape(text)}</a>`;
const items = (list: (Partial<TextItem> & { treatment?: string })[] = []) =>
  list
    .filter((item) => item.title)
    .map(
      ({ title, treatment, description }) =>
        tag('h3', title) + tag('p', treatment && `${treatment}.`, description),
    )
    .join('');

const added = (sections: AddedSection[]) =>
  sections
    .filter(isVisible)
    .map(
      ({ heading, text, questions, cards }) =>
        tag('h2', heading) + tag('p', text) + items(questions) + items(cards),
    )
    .join('');

/** Sanity leaves empty fields out or sends null. */
export type SavedPaper = {
  [Field in 'authors' | 'journal' | 'year' | 'abstract' | 'link']?: Paper[Field] | null;
} & Pick<Paper, 'title'>;

const publication = ({ title, authors, journal, year, abstract, link: address }: SavedPaper) =>
  [
    tag('h3', title),
    tag('p', [authors?.join(', '), journal, year].filter(Boolean).join('. ')),
    tag('p', abstract ?? ''),
    /^https?:\/\//i.test(address ?? '')
      ? `<p>${link(address!, `Read the paper: ${title}`)}</p>`
      : '',
  ].join('');

/** Address, hours and phone, on every page: an assistant often reads only one of them. */
function clinic({ contact }: SiteContent) {
  const whatsapp = `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`;
  return [
    '<h2>Dr. Muhammad Hassan (Dr. Hassan), General Dentist in Peshawar</h2><ul>',
    tag('li', `Address: ${contact.clinicName}, ${contact.fullAddress}`),
    ...clinicHours(contact).map(({ day, time, note }) =>
      tag('li', `Opening hours, ${day}: ${time}.`, note),
    ),
    `<li>Phone: ${link(`tel:${contact.phone.replace(/[^+\d]/g, '')}`, contact.phone)}</li>`,
    `<li>WhatsApp: ${link(whatsapp, contact.whatsapp)}</li>`,
    `<li>${link('/contact', 'Book a consultation')}</li>`,
    `<li>${link(contact.mapsUrl, 'Directions on Google Maps')}</li></ul>`,
  ].join('');
}

const texts: Record<string, (content: SiteContent, papers: SavedPaper[]) => string> = {
  '/': ({ home, pages }) =>
    [
      tag('h1', home.heroHeading, home.heroHeadingAccent),
      tag('p', home.heroText),
      home.hiddenSections.includes('about')
        ? ''
        : tag('h2', home.aboutHeading, home.aboutHeadingAccent) +
          tag('p', home.aboutParagraph1) +
          tag('p', home.aboutParagraph2),
      home.hiddenSections.includes('concerns')
        ? ''
        : tag('h2', home.concernsHeading) + items(home.concerns),
      home.hiddenSections.includes('services')
        ? ''
        : tag('h2', home.servicesHeading) + items(home.services),
      home.hiddenSections.includes('journey')
        ? ''
        : tag('h2', home.journeyHeading) + items(pages.contactPage.visitSteps),
      added(home.addedSections),
    ].join(''),
  '/about': ({ pages: { aboutPage: page } }) =>
    [
      tag('h1', page.heading),
      tag('p', page.paragraph1),
      tag('p', page.paragraph2),
      tag('h2', page.philosophyHeading),
      tag('p', page.philosophyParagraph1),
      tag('p', page.philosophyParagraph2),
      added(page.addedSections),
    ].join(''),
  '/services': ({ pages: { servicesPage: page } }) =>
    [
      tag('h1', page.heroHeading, page.heroHeadingAccent),
      tag('p', page.heroText),
      ...page.treatmentGroups.map(
        (group) =>
          tag('h2', group.title) +
          tag('p', group.subtitle) +
          tag(
            'p',
            group.indications?.length ? `Helps with: ${group.indications.join(', ')}.` : '',
          ) +
          items(
            namedTreatments(group).map(({ title, description, benefit }) => ({
              title,
              description: [description, benefit].filter(Boolean).join(' '),
            })),
          ),
      ),
      added(page.addedSections),
    ].join(''),
  '/gallery': ({ pages: { galleryPage: page } }) =>
    tag('h1', page.heroHeading, page.heroHeadingAccent) +
    tag('p', page.heroText) +
    added(page.addedSections),
  '/research': ({ pages: { researchPage: page } }, papers) =>
    [
      tag('h1', page.heading),
      tag('p', page.text),
      `<p>${link(page.scholarUrl, 'Dr. Hassan on Google Scholar')}</p>`,
      papers.length > 0 ? tag('h2', page.publicationsHeading) : '',
      ...papers.map(publication),
    ].join(''),
  '/journal': ({ pages: { journalPage: page } }) =>
    tag('h1', page.heading, page.headingAccent) + tag('p', page.text),
  '/contact': ({ pages: { contactPage: page } }) =>
    [
      tag('h1', page.heroHeading, page.heroHeadingAccent),
      tag('p', page.heroText),
      tag('h2', page.visitHeading),
      items(page.visitSteps),
      tag('h2', page.locationHeading),
      tag('p', page.locationText),
      added(page.addedSections),
    ].join(''),
};

/**
 * The words of a page as plain HTML. Most AI assistants, such as ChatGPT and Claude, do not run a
 * website's code, so without this they would see an empty page. The website replaces it on opening.
 */
export function plainText(
  path: string,
  content: SiteContent,
  papers: SavedPaper[] = builtInPapers,
): string {
  const menu = pageMeta.map((page) => `<li>${link(page.path, page.title)}</li>`).join('');
  return [
    texts[path]?.(content, papers) ?? '<h1>Page not found</h1>',
    clinic(content),
    `<ul>${menu}</ul>`,
    `<script type="application/ld+json">${factsJson(content)}</script>`,
  ].join('');
}
