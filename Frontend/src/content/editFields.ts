import { editable } from '@/lib/sanity/dashboard';

/** Marks an element as a homepage field that can be clicked in the dashboard. */
export const editHome = (path: string) => editable('homePage', 'homePage', path);

/** Marks an element as a contact detail that can be clicked in the dashboard. */
export const editContact = (path: string) => editable('clinicContact', 'clinicContact', path);

/** Path of one field in a list item. Built-in items have no key, so they open the whole list. */
export const itemPath = (list: string, item: { _key?: string }, field: string) =>
  item._key ? `${list}:${item._key}.${field}` : list;
