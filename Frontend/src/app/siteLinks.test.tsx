import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import AboutPage from '@/app/pages/AboutPage';
import ContactPage from '@/app/pages/ContactPage';
import GalleryPage from '@/app/pages/GalleryPage';
import ResearchPage from '@/app/pages/ResearchPage';
import ServicesPage from '@/app/pages/ServicesPage';
import { ScrollToLocation } from '@/app/ScrollToLocation';
import { Footer, Header } from '@/components/layout';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { sanityClient } from '@/lib/sanity/client';

const pages: Record<string, ComponentType> = {
  '/about': AboutPage,
  '/services': ServicesPage,
  '/gallery': GalleryPage,
  '/research': ResearchPage,
  '/contact': ContactPage,
};

const saved = {
  servicesPage: {
    treatmentGroups: [
      {
        _key: 'k1',
        title: 'For children',
        treatments: [{ _key: 't1', title: 'Fissure sealants' }],
      },
      { _key: 'k2', title: 'For adults', treatments: [{ _key: 't1', title: 'Night guards' }] },
    ],
  },
};

const show = async (ui: React.ReactNode, content: object | null) => {
  vi.spyOn(sanityClient, 'fetch').mockImplementation(((query: string) =>
    content && query.includes('"home"')
      ? Promise.resolve(content)
      : Promise.reject(new Error('offline'))) as never);
  const view = render(
    <MemoryRouter>
      <SiteContentProvider>{ui}</SiteContentProvider>
    </MemoryRouter>,
  );
  await act(async () => {});
  return view;
};

describe('links in the menu and footer', () => {
  it.each([
    ['built-in treatments', null],
    ['treatments the client changed', saved],
  ])('all lead to a part of the page that exists: %s', async (_name, content) => {
    const { container, unmount } = await show(
      <>
        <Header />
        <Footer />
      </>,
      content,
    );
    const hrefs = new Set<string>();
    const collect = () =>
      container.querySelectorAll('a[href*="#"]').forEach((a) => hrefs.add(a.getAttribute('href')!));
    collect();
    // Role queries are slow on whole pages, so look the menu items up directly
    for (const href of ['/about', '/services']) {
      fireEvent.mouseEnter(container.querySelector(`header nav a[href="${href}"]`)!.parentElement!);
      collect();
    }
    unmount();
    expect(hrefs.size).toBeGreaterThan(4);

    for (const [path, Page] of Object.entries(pages)) {
      const wanted = [...hrefs].filter((href) => href.startsWith(`${path}#`));
      if (wanted.length === 0) continue;
      const view = await show(<Page />, content);
      for (const href of wanted)
        expect(view.container.querySelector(`[id="${href.split('#')[1]}"]`), href).not.toBeNull();
      view.unmount();
    }
  });

  it('gives every treatment in the menu its own address', async () => {
    await show(<Header />, saved);
    fireEvent.mouseEnter(screen.getByRole('link', { name: 'Services' }).parentElement!);
    const first = screen.getByRole('link', { name: 'Fissure sealants' }).getAttribute('href');
    const second = screen.getByRole('link', { name: 'Night guards' }).getAttribute('href');
    expect(first).not.toBe(second);
  });
});

describe('arriving at a link', () => {
  it('starts a new page at the top and scrolls to the part named in the link', async () => {
    const scrolled: string[] = [];
    vi.spyOn(window, 'scrollTo').mockImplementation(() => void scrolled.push('top'));
    Element.prototype.scrollIntoView = function () {
      scrolled.push(this.id);
    };
    render(
      <MemoryRouter>
        <ScrollToLocation />
        <Link to="/a">Plain</Link>
        <Link to="/a#part">Part</Link>
        <Link to="/a?from=dashboard">Same page</Link>
        <Routes>
          <Route path="*" element={<div id="part" />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText('Plain'));
    expect(scrolled).toEqual(['top']);
    // The dashboard changes the address of the page being edited; that must not move the page
    fireEvent.click(screen.getByText('Same page'));
    expect(scrolled).toEqual(['top']);
    fireEvent.click(screen.getByText('Part'));
    await vi.waitFor(() => expect(scrolled.at(-1)).toBe('part'));
    // Choosing the same link again works too
    fireEvent.click(screen.getByText('Part'));
    await vi.waitFor(() => expect(scrolled.filter((id) => id === 'part')).toHaveLength(2));
  });
});
