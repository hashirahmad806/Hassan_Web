/**
 * Text and photos of every page and the contact details, each a single document edited by the client.
 * Imports nothing, because the build also needs it: vite/pageMetaPlugin.ts lets the page ask for this
 * content while the website's code is still downloading.
 */
const pages = [
  'aboutPage',
  'servicesPage',
  'researchPage',
  'galleryPage',
  'journalPage',
  'contactPage',
];

/** Only for the plain text that AI assistants read, so visitors do not wait for it. */
export const papersQuery = `*[_type == "scholarlyWork" && defined(title)] | order(year desc, _createdAt desc) {
  title, authors, journal, year, abstract, link
}`;

export const siteContentQuery = `{
  "home": *[_id == "homePage"][0],
  "contact": *[_id == "clinicContact"][0],
  ${pages.map((name) => `"${name}": *[_id == "${name}"][0]`).join(',\n  ')}
}`;
