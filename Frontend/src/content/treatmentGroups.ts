import type { PhotoItem, TreatmentGroup, TreatmentItem } from './pageContent';

/** Address of a treatment group on the Services page. The menu, footer and homepage link to it. */
export const groupId = ({ _key, id }: TreatmentGroup) => _key ?? id;

/** Address of one treatment. Keys are only unique within a group, so the group is part of it. */
export const treatmentId = (group: TreatmentGroup, treatment: TreatmentItem) =>
  `${groupId(group)}-${treatment._key ?? treatment.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

/** While someone is still filling in a form in the dashboard, the preview receives unnamed items. */
export const namedTreatments = (group: TreatmentGroup) =>
  (group.treatments ?? []).filter((treatment) => treatment.title);

/** Link to a group, or to the whole Services page once that group has been removed. */
export const groupHref = (groups: TreatmentGroup[], id?: string) =>
  groups.some((group) => groupId(group) === id) ? `/services#${id}` : '/services';

/**
 * One photo for each group: the photo named after the group or one of its treatments. Photos with
 * another name go to the groups that are still without one, so none that the client adds is lost.
 */
export function groupPhotos<Photo extends Pick<PhotoItem, 'title'>>(
  groups: TreatmentGroup[],
  photos: Photo[],
): (Photo | undefined)[] {
  const names = (group: TreatmentGroup) => [
    group.title,
    ...namedTreatments(group).map((treatment) => treatment.title),
  ];
  const left = [...photos];
  const take = (matches: (photo: Photo) => boolean) => {
    const index = left.findIndex(matches);
    return index < 0 ? undefined : left.splice(index, 1)[0];
  };
  const named = groups.map((group) =>
    take(({ title }) => title !== undefined && names(group).includes(title)),
  );
  return named.map((photo) => photo ?? take(() => true));
}
