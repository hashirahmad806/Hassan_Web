import { PlayIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'
import { autoCover } from './autoCover'

const INSTAGRAM_POST = /instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/[\w-]+/i

/** Explains a link that would not play on the website. Returns true when the link is fine. */
function checkLink(url?: string): true | string {
  if (!url) return true
  if (/instagram\.com/i.test(url) && !INSTAGRAM_POST.test(url)) {
    return 'This link does not open a single video. In Instagram, open the video, tap Share, then Copy link.'
  }
  if (/tiktok\.com/i.test(url) && !/\/video\/\d+/.test(url)) {
    return 'This is a short TikTok link, so visitors will leave your website to watch. To play it here, open the link in a browser and copy the full address from the top.'
  }
  if (/fb\.watch|facebook\.com\/share/i.test(url)) {
    return 'This is a short Facebook link, so visitors will leave your website to watch. To play it here, open the link in a browser and copy the full address from the top.'
  }
  return true
}

export const reel = defineType({
  name: 'reel',
  title: 'Video',
  type: 'document',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'link',
      title: 'Video link',
      type: 'url',
      description:
        'Paste the link from Instagram, YouTube, TikTok or Facebook. In the app, open the video, tap Share, then Copy link. The video must be public.',
      placeholder: 'https://www.instagram.com/reel/…',
      validation: (Rule) => [
        Rule.uri({ scheme: ['https', 'http'] }).error('Paste the full link, starting with https://'),
        Rule.custom((url, { document }) =>
          url || document?.video ? true : 'Paste a link, or upload a video file below.',
        ),
        Rule.custom<string>(checkLink).warning(),
      ],
    }),
    defineField({
      name: 'title',
      type: 'string',
      description: 'Shown on the cover. For example: Veneers in two visits',
      validation: (Rule) => Rule.required().error('Add a title for this video.'),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover photo (optional)',
      type: 'image',
      description:
        'The picture visitors see before the video plays. Leave it empty and one is chosen for you.',
      options: { hotspot: true },
    }),
    autoCover('coverImage'),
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
        'Optional. Upload an MP4 to play it on your website without the platform’s own player. Keep it under 50 MB so it loads quickly.',
      options: { accept: 'video/mp4' },
    }),
    defineField({
      name: 'publishedAt',
      title: 'Date',
      type: 'datetime',
      description: 'The newest video comes first.',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required().error('Choose a date.'),
    }),
  ],
  orderings: [
    { title: 'Newest first', name: 'newest', by: [{ field: 'publishedAt', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', date: 'publishedAt', media: 'coverImage', auto: 'autoCover', video: 'video.asset._ref', link: 'link' },
    prepare: ({ title, date, media, auto, video, link }) => ({
      title: title || 'Untitled video',
      subtitle: [
        date && new Date(date).toLocaleDateString('en-GB'),
        video ? 'Uploaded video' : link?.match(/instagram|youtu|tiktok|facebook|fb\.watch/i) &&
          { instagram: 'Instagram', youtu: 'YouTube', tiktok: 'TikTok', facebook: 'Facebook', 'fb.watch': 'Facebook' }[
            link.match(/instagram|youtu|tiktok|facebook|fb\.watch/i)[0].toLowerCase() as string
          ],
      ]
        .filter(Boolean)
        .join(' · '),
      media: media ?? auto,
    }),
  },
})
