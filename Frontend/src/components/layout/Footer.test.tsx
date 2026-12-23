import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { sanityClient } from '@/lib/sanity/client';
import { Footer } from './Footer';

const show = async (saved: object | null) => {
  vi.spyOn(sanityClient, 'fetch').mockResolvedValue(saved as never);
  render(
    <MemoryRouter>
      <SiteContentProvider>
        <Footer hasInvitation />
      </SiteContentProvider>
    </MemoryRouter>,
  );
  await act(async () => {});
};

it('invites visitors to book, in the words of the client, and gives directions', async () => {
  await show({
    home: { bannerHeading: 'Come and', bannerHeadingAccent: 'say hello', bannerButton: 'Visit us' },
    contact: { mapsUrl: 'https://maps.google.com/?q=clinic' },
  });
  expect(screen.getByRole('heading', { name: 'Come and say hello' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Visit us' })).toHaveAttribute('href', '/contact');
  expect(screen.getByRole('link', { name: 'Get directions' })).toHaveAttribute(
    'href',
    'https://maps.google.com/?q=clinic',
  );
});

it('adds no built-in gold words to a heading the client typed', async () => {
  await show({ home: { bannerHeading: 'Come and see us' } });
  expect(screen.getByRole('heading', { name: 'Come and see us' })).toBeInTheDocument();
});

it('lists the treatment groups the client has', async () => {
  await show({ servicesPage: { treatmentGroups: [{ _key: 'kids', title: 'For children' }] } });
  expect(screen.getByRole('link', { name: 'For children' })).toHaveAttribute(
    'href',
    '/services#kids',
  );
  expect(screen.queryByText('Restorative Dentistry')).toBeNull();
});
