import type { TreatmentGroup, TreatmentItem } from './pageContent';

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
