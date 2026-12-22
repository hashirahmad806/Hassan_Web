import { defineArrayMember, defineType } from 'sanity'

export const blockContent = defineType({
  title: 'Article text',
  name: 'blockContent',
  type: 'array',
  of: [
    defineArrayMember({
      title: 'Block',
      type: 'block',
      styles: [
        { title: 'Paragraph', value: 'normal' },
        { title: 'Large heading', value: 'h2' },
        { title: 'Medium heading', value: 'h3' },
        { title: 'Small heading', value: 'h4' },
        { title: 'Quote', value: 'blockquote' },
      ],
      lists: [
        { title: 'Bullet', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
          { title: 'Underline', value: 'underline' },
        ],
        annotations: [
          {
            title: 'Link',
            name: 'link',
            type: 'object',
            fields: [
              {
                title: 'URL',
                name: 'href',
                type: 'url',
                validation: (Rule) =>
                  Rule.uri({
                    scheme: ['http', 'https', 'mailto', 'tel'],
                  }),
              },
              {
                title: 'Open in a new tab',
                name: 'blank',
                type: 'boolean',
                initialValue: true,
              },
            ],
          },
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Describe the photo',
          description: 'Read aloud to visitors who cannot see it.',
          validation: (Rule) =>
            Rule.required().error('Add a short description of the photo.'),
        },
        {
          name: 'caption',
          type: 'string',
          title: 'Caption',
        },
      ],
    }),
    defineArrayMember({
      name: 'dentalCallout',
      title: 'Tip box',
      type: 'object',
      fields: [
        {
          name: 'type',
          title: 'Type',
          type: 'string',
          options: {
            list: [
              { title: "Dentist's tip", value: 'tip' },
              { title: 'Important', value: 'warning' },
              { title: 'Good to know', value: 'info' },
              { title: 'Daily care reminder', value: 'hygiene' },
            ],
            layout: 'radio',
          },
          initialValue: 'tip',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'title',
          title: 'Title',
          type: 'string',
          placeholder: 'For example: After a tooth is removed',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'message',
          title: 'Message',
          type: 'text',
          rows: 3,
          validation: (Rule) => Rule.required(),
        },
      ],
      preview: {
        select: {
          title: 'title',
          content: 'message',
        },
        prepare({ title, content }) {
          return {
            title: title || 'Tip box',
            subtitle: content,
          }
        },
      },
    }),
  ],
})
