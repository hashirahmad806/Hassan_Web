import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { sanityClient } from '@/lib/sanity/client';
import { Treatments } from './Treatments';

// As if the page were shown inside the dashboard
vi.mock('@/lib/sanity/dashboard', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/sanity/dashboard')>();
  return {
    ...original,
    editable: (id: string, type: string, path: string) =>
      original.toEditAttribute(true, id, type, path),
  };
});

const show = async (home: object | null, servicesPage: object | null = null) => {
  vi.spyOn(sanityClient, 'fetch').mockResolvedValue({ home, servicesPage } as never);
  const view = render(
    <MemoryRouter>
      <SiteContentProvider>
        <Treatments />
      </SiteContentProvider>
    </MemoryRouter>,
  );
  await act(async () => {});
  return view;
};
const card = (title: string) => screen.getByRole('heading', { name: title }).closest('a')!;

describe('homepage services', () => {
  it('opens the details of each treatment and invents no prices', async () => {
    const { container } = await show(null);
    expect(card('Cosmetic Dentistry')).toHaveAttribute('href', '/services#cosmetic');
    expect(card('Dental Implants')).toHaveAttribute('href', '/services#restorative');
    expect(card('Orthodontics')).toHaveAttribute('href', '/services#orthodontics');
    expect(card('General Care')).toHaveAttribute('href', '/services#preventative');
    expect(container).not.toHaveTextContent(/\$|invisalign/i);
  });

  it('shows what the client typed, with a price only when there is one', async () => {
    await show({
      servicesHeading: 'How I can help',
      services: [
        { _key: 'a', title: 'Braces', description: 'For teenagers', price: 'From Rs 90,000' },
        { _key: 'b', title: 'Check-up', description: 'Twice a year' },
      ],
    });
    expect(screen.getByRole('heading', { name: 'How I can help' })).toBeInTheDocument();
    expect(within(card('Braces')).getByText('From Rs 90,000')).toBeInTheDocument();
    expect(card('Check-up')).not.toHaveTextContent(/Rs|undefined/);
    expect(screen.queryByText('General Care')).toBeNull();
  });

  it('keeps the photo of a renamed treatment, uses an uploaded one, and copes with none', async () => {
    await show({
      services: [
        { _key: 'services2', title: 'Implants by Hassan' },
        { _key: 'b', title: 'Own', photo: { asset: { _ref: 'image-abc123-900x1200-jpg' } } },
        { _key: 'c', title: 'No photo yet' },
      ],
    });
    const src = (title: string) => card(title).querySelector('img')?.getAttribute('src');
    expect(src('Implants by Hassan')).toContain('proto_case4');
    expect(src('Own')).toContain('abc123');
    expect(src('No photo yet')).toBeUndefined();
  });

  it('opens the Services page when the chosen group no longer exists', async () => {
    await show(
      { services: [{ _key: 'a', title: 'Whitening', opens: 'cosmetic' }] },
      { treatmentGroups: [{ _key: 'other', title: 'Other' }] },
    );
    expect(card('Whitening')).toHaveAttribute('href', '/services');
  });

  it('opens the service for editing wherever its card is clicked in the dashboard', async () => {
    await show({ services: [{ _key: 'a', title: 'Whitening' }] });
    expect(card('Whitening').dataset.sanity).toContain('path=services:a;');
  });
});
