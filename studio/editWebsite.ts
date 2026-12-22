import { EditIcon } from '@sanity/icons'
import { defineDocuments, defineLocations, presentationTool } from 'sanity/presentation'
import { pages } from './schemas/pages'
import { SITE_URL } from './siteUrl'

/** Name of the tool, which is also its address in the dashboard. */
const TOOL = 'website'
const isDevelopment = process.env.NODE_ENV === 'development'

/** Address that shows a page of the website and, when given, opens one field beside it. */
export const editPath = (page: string, field?: { document: string; name: string }) =>
  `/${TOOL}${field ? `/${field.document}/${field.document}/${field.name}` : ''}?preview=${encodeURIComponent(page)}`

/** Address that opens an empty form beside the page where the new item will appear. */
export const addPath = (page: string, type: string) =>
  `/${TOOL}/${type}/${crypto.randomUUID()}?preview=${encodeURIComponent(page)}`

/** The real website, where the client clicks the part to change. */
export const editWebsiteTool = presentationTool({
  name: TOOL,
  title: 'Edit my website',
  icon: EditIcon,
  previewUrl: { initial: isDevelopment ? 'http://localhost:5173' : SITE_URL },
  allowOrigins: isDevelopment ? ['http://localhost:5173'] : [SITE_URL],
  resolve: {
    // Which form to open for the page being viewed
    mainDocuments: defineDocuments([
      { route: '/', filter: '_id == "homePage"' },
      ...pages.map(({ name, path }) => ({ route: path, filter: `_id == "${name}"` })),
      { route: '/journal/:slug', filter: '_type == "post" && slug.current == $slug' },
    ]),
    // Where each kind of content appears
    locations: {
      homePage: defineLocations({ locations: [{ title: 'Homepage', href: '/' }] }),
      clinicContact: defineLocations({
        message: 'Used on every page of the website',
        tone: 'caution',
        locations: [{ title: 'Contact page', href: '/contact' }],
      }),
      post: defineLocations({
        select: { title: 'title', slug: 'slug.current' },
        resolve: (doc) => ({
          locations: [
            ...(doc?.slug ? [{ title: doc.title || 'Untitled', href: `/journal/${doc.slug}` }] : []),
            { title: 'All articles', href: '/journal' },
          ],
        }),
      }),
      ...Object.fromEntries(
        pages.map(({ name, title, path }) => [
          name,
          defineLocations({ locations: [{ title, href: path }] }),
        ]),
      ),
      scholarlyWork: defineLocations({ locations: [{ title: 'Research', href: '/research' }] }),
      researchPost: defineLocations({ locations: [{ title: 'Research', href: '/research' }] }),
      academicHonor: defineLocations({ locations: [{ title: 'Research', href: '/research' }] }),
      reel: defineLocations({ locations: [{ title: 'Gallery', href: '/gallery' }] }),
      galleryCase: defineLocations({ locations: [{ title: 'Gallery', href: '/gallery' }] }),
      testimonial: defineLocations({ locations: [{ title: 'Gallery', href: '/gallery' }] }),
    },
  },
})
