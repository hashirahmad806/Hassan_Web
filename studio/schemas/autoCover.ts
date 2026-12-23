import { defineField } from 'sanity'
import { AutoCoverInput } from '../components/AutoCoverInput'

/** The picture used when a video has no cover photo of its own. `ownCover` is the field of that photo. */
export const autoCover = (ownCover: string) =>
  defineField({
    name: 'autoCover',
    title: 'Cover chosen for you',
    type: 'image',
    description: 'Used because you added no cover photo.',
    components: { input: AutoCoverInput },
    fields: [defineField({ name: 'madeFrom', type: 'string', hidden: true })],
    hidden: ({ parent }) =>
      Boolean(parent?.[ownCover]?.asset) || !(parent?.link || parent?.video?.asset),
  })
