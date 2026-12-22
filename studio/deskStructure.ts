import {
  BookIcon,
  LinkIcon,
  DocumentTextIcon,
  DocumentsIcon,
  EditIcon,
  EnvelopeIcon,
  HomeIcon,
  ImagesIcon,
  PlayIcon,
  StarIcon,
  UserIcon,
} from '@sanity/icons'
import type { StructureResolver } from 'sanity/structure'
import { pages } from './schemas/pages'

const API_VERSION = '2024-03-01'

/**
 * Types that exist in the schema but are not shown on the website yet.
 * They stay out of the menus so nobody edits something that has no effect.
 */
export const HIDDEN_TYPES = ['siteSettings', 'service']

/** Types with exactly one document, which can be edited but not added, copied or removed. */
export const SINGLE_TYPES = ['homePage', 'clinicContact', ...pages.map((page) => page.name)]

/** The doctor's menu. Every item here appears on the website. */
export const deskStructure: StructureResolver = (S) =>
  S.list()
    .title('Website Content')
    .items([
      S.listItem()
        .id('homepage')
        .title('Homepage')
        .icon(HomeIcon)
        .child(S.document().schemaType('homePage').documentId('homePage').title('Homepage')),
      ...pages.map(({ name, title, icon }) =>
        S.listItem()
          .id(name)
          .title(title)
          .icon(icon)
          .child(S.document().schemaType(name).documentId(name).title(title)),
      ),
      S.listItem()
        .id('contact')
        .title('Contact details')
        .icon(EnvelopeIcon)
        .child(S.document().schemaType('clinicContact').documentId('clinicContact').title('Contact details')),
      S.divider(),
      S.listItem()
        .id('articles')
        .title('Blog Articles')
        .icon(DocumentTextIcon)
        .child(
          S.list()
            .title('Blog Articles')
            .items([
              S.listItem()
                .id('all')
                .title('All articles')
                .icon(DocumentsIcon)
                .child(
                  S.documentTypeList('post')
                    .title('All articles')
                    .defaultOrdering([{ field: 'publishedAt', direction: 'desc' }]),
                ),
              S.listItem()
                .id('unpublished')
                .title('Unpublished changes')
                .icon(EditIcon)
                .child(
                  S.documentList()
                    .title('Unpublished changes')
                    .schemaType('post')
                    .apiVersion(API_VERSION)
                    .filter('_type == "post" && _id in path("drafts.**")'),
                ),
              S.divider(),
              S.listItem()
                .id('authors')
                .title('Authors')
                .icon(UserIcon)
                .child(S.documentTypeList('author').title('Authors')),
            ]),
        ),
      S.listItem()
        .id('reels')
        .title('Instagram Reels')
        .icon(PlayIcon)
        .child(
          S.documentTypeList('reel')
            .title('Instagram Reels')
            .defaultOrdering([{ field: 'publishedAt', direction: 'desc' }]),
        ),
      S.listItem()
        .id('cases')
        .title('Before & After Cases')
        .icon(ImagesIcon)
        .child(S.documentTypeList('galleryCase').title('Before & After Cases')),
      S.listItem()
        .id('reviews')
        .title('Patient Reviews')
        .icon(StarIcon)
        .child(
          S.documentTypeList('testimonial')
            .title('Patient Reviews')
            .defaultOrdering([{ field: 'order', direction: 'asc' }]),
        ),
      S.divider(),
      S.listItem()
        .id('research')
        .title('Research & Awards')
        .icon(BookIcon)
        .child(
          S.list()
            .title('Research & Awards')
            .items([
              S.listItem()
                .id('papers')
                .title('Publications')
                .icon(BookIcon)
                .child(
                  S.documentTypeList('scholarlyWork')
                    .title('Publications')
                    .defaultOrdering([{ field: 'year', direction: 'desc' }]),
                ),
              S.listItem()
                .id('links')
                .title('Posts, talks & news')
                .icon(LinkIcon)
                .child(
                  S.documentTypeList('researchPost')
                    .title('Posts, talks & news')
                    .defaultOrdering([{ field: 'date', direction: 'desc' }]),
                ),
              S.listItem()
                .id('awards')
                .title('Degrees & awards')
                .icon(StarIcon)
                .child(
                  S.documentTypeList('academicHonor')
                    .title('Degrees & awards')
                    .defaultOrdering([{ field: 'year', direction: 'desc' }]),
                ),
            ]),
        ),
    ])
