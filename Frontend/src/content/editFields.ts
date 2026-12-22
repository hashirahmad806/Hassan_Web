import { editable } from '@/lib/sanity/dashboard';
import type { PageName, Pages } from './pageContent';

/** Marks an element as a homepage field that can be clicked in the dashboard. */
export const editHome = (path: string) => editable('homePage', 'homePage', path);

/** The same for the other pages: `const edit = editPage('aboutPage')`, then `{...edit('heading')}`. */
export const editPage =
  <Name extends PageName>(page: Name) =>
  (path: (keyof Pages[Name] & string) | `${keyof Pages[Name] & string}:${string}`) =>
    editable(page, page, path);

/** Marks an element as a contact detail that can be clicked in the dashboard. */
export const editContact = (path: string) => editable('clinicContact', 'clinicContact', path);

/**
 * Path of a list item, or of one field in it. Built-in items have no key, so they open the whole list.
 */
export const itemPath = <List extends string>(
  list: List,
  item: { _key?: string },
  field?: string,
): List | `${List}:${string}` =>
  item._key ? `${list}:${item._key}${field ? `.${field}` : ''}` : list;
