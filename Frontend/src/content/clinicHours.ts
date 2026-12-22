import type { HoursItem } from './SiteContentProvider';

const builtInHours: HoursItem[] = [
  { day: 'Mon – Fri', time: '09:00 AM – 07:00 PM' },
  { day: 'Saturday', time: '10:00 AM – 06:00 PM' },
  { day: 'Sunday', time: 'By appointment' },
];

/** Opening hours from the contact form, or the built-in ones until the clinic fills them in. */
export const clinicHours = ({ hours }: { hours: HoursItem[] }) =>
  hours.length > 0 ? hours : builtInHours;
