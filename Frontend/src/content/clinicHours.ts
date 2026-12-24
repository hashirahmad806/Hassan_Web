import type { HoursItem } from './SiteContentProvider';

const builtInHours: HoursItem[] = [
  { day: 'Mon – Sat', time: '03:00 PM – 08:00 PM' },
  {
    day: 'Sunday',
    time: 'Closed',
    note: 'Need another time? Call or message Dr. Hassan to ask about a special appointment.',
  },
];

/** Opening hours from the contact form, or the built-in ones until the clinic fills them in. */
export const clinicHours = ({ hours }: { hours: HoursItem[] }) =>
  hours.length > 0 ? hours : builtInHours;
