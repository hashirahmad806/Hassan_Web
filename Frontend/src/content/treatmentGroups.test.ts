import { expect, it } from 'vitest';
import { groupPhotos } from './treatmentGroups';

const groups = [
  { id: 'a', title: 'Repairs', treatments: [{ title: 'Implants' }] },
  { id: 'b', title: 'Surgery', treatments: [{ title: 'Extractions' }] },
  { id: 'c', title: 'Braces', treatments: [] },
] as unknown as Parameters<typeof groupPhotos>[0];

it('puts each photo next to the treatment it is named after', () => {
  const photos = [{ title: 'Braces' }, { title: 'Implants' }];
  expect(groupPhotos(groups, photos)).toEqual([photos[1], undefined, photos[0]]);
});

it('still shows a photo that the client gave another name', () => {
  const photos = [{ title: 'My new photo' }, { title: 'Implants' }];
  expect(groupPhotos(groups, photos)).toEqual([photos[1], photos[0], undefined]);
});
