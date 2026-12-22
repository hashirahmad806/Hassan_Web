import { EnvelopeIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType, type StringRule } from 'sanity'

const phoneNumber = (rule: StringRule) =>
  rule.custom((value) => {
    if (!value) return true
    const digits = value.replace(/\D/g, '')
    return /^\+[\d\s()-]+$/.test(value) && digits.length >= 10 && digits.length <= 15
      ? true
      : 'Start with + and the country code. For example: +92 334 1234567'
  })

/** One document only: contact details used across the whole website. Empty fields keep the built-in ones. */
export const clinicContact = defineType({
  name: 'clinicContact',
  title: 'Contact details',
  type: 'document',
  icon: EnvelopeIcon,
  groups: [
    { name: 'contact', title: 'Phone & email', default: true },
    { name: 'location', title: 'Address & opening hours' },
    { name: 'social', title: 'Social media' },
  ],
  fields: [
    defineField({
      name: 'phone',
      title: 'Phone number',
      type: 'string',
      group: 'contact',
      description: 'Used by every call button. For example: +92 334 1234567',
      validation: phoneNumber,
    }),
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp number',
      type: 'string',
      group: 'contact',
      description: 'Used by every WhatsApp button. For example: +92 334 1234567',
      validation: phoneNumber,
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      group: 'contact',
      description: 'Shown to visitors. Booking requests from the form are not affected.',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: 'address',
      title: 'Short address',
      type: 'string',
      group: 'location',
      description: 'Shown at the bottom of every page.',
    }),
    defineField({
      name: 'clinicName',
      title: 'Clinic name and floor',
      type: 'string',
      group: 'location',
      description: 'Shown on the Contact page.',
    }),
    defineField({
      name: 'fullAddress',
      title: 'Street and city',
      type: 'string',
      group: 'location',
      description: 'Shown on the Contact page.',
    }),
    defineField({
      name: 'mapsUrl',
      title: 'Google Maps link',
      type: 'url',
      group: 'location',
      description: 'In Google Maps, open your clinic, press Share, then Copy link. Paste it here.',
    }),
    defineField({
      name: 'hours',
      title: 'Opening hours',
      type: 'array',
      group: 'location',
      description: 'Shown at the bottom of every page and on the Contact page.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'slot',
          title: 'Day',
          fields: [
            defineField({
              name: 'day',
              title: 'Day or days',
              type: 'string',
              description: 'For example: Monday – Friday',
              validation: (rule) => rule.required().error('Add the day.'),
            }),
            defineField({
              name: 'time',
              title: 'Time',
              type: 'string',
              description: 'For example: 10:00 AM – 07:00 PM, or Closed',
              validation: (rule) => rule.required().error('Add the time.'),
            }),
            defineField({ name: 'note', title: 'Note (optional)', type: 'string' }),
          ],
          preview: { select: { title: 'day', subtitle: 'time' } },
        }),
      ],
    }),
    defineField({ name: 'instagram', title: 'Instagram page', type: 'url', group: 'social' }),
    defineField({ name: 'facebook', title: 'Facebook page', type: 'url', group: 'social' }),
    defineField({ name: 'linkedin', title: 'LinkedIn page', type: 'url', group: 'social' }),
  ],
  preview: { prepare: () => ({ title: 'Contact details' }) },
})
