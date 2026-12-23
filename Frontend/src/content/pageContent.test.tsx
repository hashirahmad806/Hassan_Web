import { act, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import AboutPage from '@/app/pages/AboutPage';
import ContactPage from '@/app/pages/ContactPage';
import GalleryPage from '@/app/pages/GalleryPage';
import JournalPage from '@/app/pages/JournalPage';
import ServicesPage from '@/app/pages/ServicesPage';
import { builtInPages } from '@/content/pageContent';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { sanityClient } from '@/lib/sanity/client';
import { siteContentQuery } from '@/lib/sanity/queries';

const show = async (Page: ComponentType, saved: object | null) => {
  vi.spyOn(sanityClient, 'fetch').mockImplementation(((query: string) =>
    query === siteContentQuery && saved
      ? Promise.resolve(saved)
      : Promise.reject(new Error('offline'))) as never);
  const view = render(
    <MemoryRouter>
      <SiteContentProvider>
        <Page />
      </SiteContentProvider>
    </MemoryRouter>,
  );
  await act(async () => {});
  return view;
};

describe('page content from the dashboard', () => {
  it('shows the About sections only once the doctor has filled them in', async () => {
    const { unmount } = await show(AboutPage, null);
    expect(screen.getByRole('heading', { level: 1, name: builtInPages.aboutPage.heading })).toBeInTheDocument();
    expect(screen.queryByText('Education & training')).toBeNull();
    expect(screen.queryByText('My journey')).toBeNull();
    unmount();

    await show(AboutPage, {
      aboutPage: {
        heading: 'Hello, I am Hassan',
        photo: { asset: { _ref: 'image-abc123-900x1200-jpg' }, alt: 'In the clinic' },
        education: [{ _key: 'e', title: 'BDS', description: 'Peshawar' }],
        journey: [{ _key: 'j', year: '2023', title: 'First clinic', description: 'We opened.' }],
      },
    });
    expect(screen.getByRole('heading', { level: 1, name: 'Hello, I am Hassan' })).toBeInTheDocument();
    expect(screen.getByAltText('In the clinic')).toHaveAttribute(
      'src',
      expect.stringContaining('abc123'),
    );
    expect(screen.getByText('Education & training')).toBeInTheDocument();
    expect(screen.getByText('BDS')).toBeInTheDocument();
    expect(screen.getByText('First clinic')).toBeInTheDocument();
    expect(screen.queryByText('Memberships')).toBeNull();
  });

  it('makes no claims of its own, and shows a patient review only once there is one', async () => {
    for (const Page of [ServicesPage, GalleryPage, ContactPage, AboutPage]) {
      const { container, unmount } = await show(Page, null);
      expect(container).not.toHaveTextContent(
        /500\+|50\+|10k\+|5\.0|patient satisfaction|patient rating|verified patient|VIP admission|class-100|leica|valet|(private|executive) lift|espresso|chauffeur|mercedes|subterranean|CBCT|swiss|concierge hospitality|khyber range/i,
      );
      expect(screen.queryByLabelText('5 star rating')).toBeNull();
      unmount();
    }
    await show(ContactPage, {
      contactPage: { assurances: ['Free parking'], reviewText: 'Kind and careful.', reviewAuthor: 'Sana, Peshawar' },
    });
    expect(screen.getByText('Free parking')).toBeInTheDocument();
    expect(screen.getByText(/Kind and careful\./)).toBeInTheDocument();
    expect(screen.getByText(/Sana, Peshawar/)).toBeInTheDocument();
  });

  it('shows treatments in the order the doctor chose and keeps footer links working', async () => {
    const { container } = await show(ServicesPage, {
      servicesPage: {
        treatmentGroups: [
          {
            _key: 'cosmetic',
            title: 'Smile design',
            treatments: [{ _key: 't', title: 'Tooth gems', description: 'Small and removable.' }],
          },
          { _key: 'new', title: 'Children' },
        ],
      },
    });
    expect(screen.getByText('Tooth gems')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Children' })).toBeInTheDocument();
    expect(screen.queryByText('Dental Implants', { selector: 'h3' })).toBeNull();
    expect(container.querySelector('#cosmetic')).toHaveTextContent('Smile design');
    expect(container.textContent).not.toMatch(/undefined/);
  });

  it('keeps a small photo when its name is changed, and hides a new one until it has a photo', async () => {
    await show(ServicesPage, {
      servicesPage: {
        heroPhotos: [
          { _key: 'heroPhotos2', title: 'Implants by Hassan' },
          { _key: 'x1', title: 'Added without a photo' },
        ],
      },
    });
    const photo = screen.getByText('Implants by Hassan').closest('figure')?.querySelector('img');
    expect(photo).toHaveAttribute('src', expect.stringContaining('proto_case4'));
    expect(screen.queryByText('Added without a photo')).toBeNull();
  });

  it.each([
    ['Gallery', GalleryPage, 'galleryPage', 'heroText'],
    ['Journal', JournalPage, 'journalPage', 'text'],
    ['Contact', ContactPage, 'contactPage', 'visitHeading'],
    ['Services', ServicesPage, 'servicesPage', 'heroText'],
  ])('shows new words on the %s page', async (_name, Page, page, field) => {
    await show(Page, { [page]: { [field]: 'Words from the doctor' } });
    expect(screen.getByText('Words from the doctor')).toBeInTheDocument();
  });
});

describe('page fields', () => {
  const forms = readFileSync('../studio/schemas/pages.ts', 'utf8')
    .split(/definePage\(\s*'/)
    .slice(1);

  it.each(Object.entries(builtInPages))('%s has the same fields in the form', (page, content) => {
    const form = forms.find((part) => part.startsWith(`${page}'`)) ?? '';
    const inForm = [...form.matchAll(/^ {4}[a-zA-Z]+\(\s*'(\w+)'/gm)].map((match) => match[1]);
    expect(inForm.sort()).toEqual(Object.keys(content).sort());
  });
});
