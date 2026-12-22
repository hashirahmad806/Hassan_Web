import type { TreatmentGroup } from './pageContent';

/** Address of a treatment group on the Services page. Links in the footer rely on the built-in ones. */
export const groupId = ({ _key, id }: TreatmentGroup) => _key ?? id;
