import type { ComponentType } from 'react';
import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { sanityClient } from '@/lib/sanity/client';
import AboutPage from './AboutPage';
import ContactPage from './ContactPage';
import GalleryPage from './GalleryPage';
import HomePage from './HomePage';
import JournalPage from './JournalPage';
import NotFoundPage from './NotFoundPage';
import ResearchPage from './ResearchPage';
import ServicesPage from './ServicesPage';

const show = async (Page: ComponentType, path: string) => {
  vi.spyOn(sanityClient, 'fetch').mockResolvedValue(null as never);
  render(
    <MemoryRouter initialEntries={[path]}>
      <SiteContentProvider>
        <Page />
      </SiteContentProvider>
    </MemoryRouter>,
  );
  await act(async () => {});
};
// The first header on the page is the menu bar; sections can have their own
const menuBar = () => screen.getAllByRole('banner')[0];
const invitations = () => screen.queryAllByRole('link', { name: /^book/i });

// The menu bar stays on the screen, so its button is enough. Repeating it on every section made the
// website feel pushy.
describe('invitations to book', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each<[string, ComponentType]>([
    ['/about', AboutPage],
    ['/services', ServicesPage],
    ['/gallery', GalleryPage],
    ['/research', ResearchPage],
    ['/journal', JournalPage],
    ['/nothing-here', NotFoundPage],
  ])('are only in the menu bar on %s', async (path, Page) => {
    await show(Page, path);
    expect(invitations()).toHaveLength(1);
    expect(within(menuBar()).getByRole('link', { name: /^book/i })).toBe(invitations()[0]);
  });

  it('are at the start and the end of the homepage', async () => {
    await show(HomePage, '/');
    const inPage = invitations().filter((link) => !menuBar().contains(link));
    expect(inPage).toHaveLength(2);
  });

  it('are replaced by the form itself on the Contact page', async () => {
    await show(ContactPage, '/contact');
    expect(invitations()).toHaveLength(0);
    expect(screen.getByRole('form', { name: 'Book a consultation' })).toBeInTheDocument();
  });
});
