import { PlayIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

const INSTAGRAM_POST = /instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/[\w-]+/i

export const reel = defineType({
  name: 'reel',
  title: 'Instagram Reel',
  type: 'document',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Shown under the video. For example: Veneers in two visits',
      validation: (Rule) => Rule.required().error('Add a title for this reel.'),
    }),
    defineField({
      name: 'instagramUrl',
      title: 'Instagram link',
      type: 'url',
      description: 'In Instagram, open the reel, tap Share, then Copy link. Paste it here. The account must be public.',
      placeholder: 'https://www.instagram.com/reel/…',
      validation: (Rule) =>
        Rule.required()
          .error('Paste the link to the reel.')
          .custom((url) =>
            !url || INSTAGRAM_POST.test(url)
              ? true
              : 'This link does not open a single reel. In Instagram, open the reel, tap Share, then Copy link.',
          ),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      description: 'Optional. One or two sentences about what the video shows.',
    }),
    defineField({
      name: 'video',
      title: 'Video file',
      type: 'file',
      description:
        "Optional. Upload the MP4 to play it directly on your website. Without it, visitors see Instagram's own player. Keep it under 50 MB so it loads quickly.",
      options: { accept: 'video/mp4' },
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover photo',
      type: 'image',
      description: 'Optional. Shown while an uploaded video is loading.',
      options: { hotspot: true },
      hidden: ({ parent }) => !parent?.video,
    }),
    defineField({
      name: 'publishedAt',
      title: 'Date',
      type: 'datetime',
      description: 'The newest six reels are shown, latest first.',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required().error('Choose a date.'),
    }),
  ],
  orderings: [
    { title: 'Newest first', name: 'newest', by: [{ field: 'publishedAt', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', date: 'publishedAt', media: 'coverImage', video: 'video.asset._ref' },
    prepare: ({ title, date, media, video }) => ({
      title: title || 'Untitled reel',
      subtitle: [date && new Date(date).toLocaleDateString('en-GB'), video ? 'Uploaded video' : 'Instagram player']
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
})
