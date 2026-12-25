import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { PageHead } from './PageHead';

it('tells Google who the dentist is, where he works and what he treats', () => {
  const { container } = render(
    <MemoryRouter>
      <PageHead />
    </MemoryRouter>,
  );
  const facts = JSON.parse(container.querySelector('script')!.textContent!)['@graph'];
  const [, dentist, clinic] = facts;
  expect(dentist).toMatchObject({
    name: 'Dr. Muhammad Hassan',
    alternateName: ['Dr. Hassan', 'Muhammad Hassan'],
    jobTitle: 'General Dentist',
  });
  expect(dentist.worksFor['@id']).toBe(clinic['@id']);
  expect(dentist.sameAs).toContain('https://www.instagram.com/im.hassanbds/');
  expect(dentist.sameAs).toContain('https://scholar.google.com/citations?user=HJX5X5QAAAAJ');
  expect(clinic.address.addressLocality).toBe('Peshawar');
  expect(JSON.stringify(clinic.hasOfferCatalog)).toContain('"name":"Dental Implants"');
});
