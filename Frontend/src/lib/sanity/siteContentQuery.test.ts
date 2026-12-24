import { expect, it } from 'vitest';
import { pageNames } from '@/content/pageContent';
import { siteContentQuery } from './siteContentQuery';

it('asks for every page that the client can edit', () => {
  for (const name of [...pageNames, 'homePage', 'clinicContact'])
    expect(siteContentQuery).toContain(`*[_id == "${name}"][0]`);
});
