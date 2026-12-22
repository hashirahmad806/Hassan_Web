import {
  BookIcon,
  DocumentTextIcon,
  DocumentsIcon,
  EditIcon,
  ImagesIcon,
  PlayIcon,
  StarIcon,
  UserIcon,
} from '@sanity/icons'
import type { StructureResolver } from 'sanity/structure'

const API_VERSION = '2024-03-01'

/**
 * Types that exist in the schema but are not shown on the website yet.
 * They stay out of the menus so nobody edits something that has no effect.
 */
export const HIDDEN_TYPES = ['siteSettings', 'service']

/** The doctor's menu. Every item here appears on the website. */
export const deskStructure: StructureResolver = (S) =>
  S.list()
    .title('Website Content')
    .items([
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
                .title('Research papers')
                .icon(BookIcon)
                .child(
                  S.documentTypeList('scholarlyWork')
                    .title('Research papers')
                    .defaultOrdering([{ field: 'year', direction: 'desc' }]),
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
