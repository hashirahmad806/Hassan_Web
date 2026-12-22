import { UserIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const author = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Full name',
      type: 'string',
      description: 'Shown on the article. For example: Dr. Muhammad Hassan',
      validation: (Rule) => Rule.required().error("Add the author's name."),
    }),
    defineField({
      name: 'credentials',
      title: 'Qualifications',
      type: 'string',
      description: 'Optional. For example: BDS, RDS',
    }),
  ],
  preview: { select: { title: 'name', subtitle: 'credentials' } },
})
