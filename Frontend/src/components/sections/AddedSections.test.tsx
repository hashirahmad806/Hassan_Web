import { act, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AboutPage from '@/app/pages/AboutPage';
import ContactPage from '@/app/pages/ContactPage';
import GalleryPage from '@/app/pages/GalleryPage';
import HomePage from '@/app/pages/HomePage';
import ServicesPage from '@/app/pages/ServicesPage';
import { sectionPlaces, type PageWithSections } from '@/content/addedSections';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { sanityClient } from '@/lib/sanity/client';
import { siteContentQuery } from '@/lib/sanity/queries';

vi.mock('@/store/preloaderStore', () => ({
  usePreloaderStore: (select?: (state: { hasSeenIntro: boolean }) => unknown) =>
    select ? select({ hasSeenIntro: true }) : { hasSeenIntro: true },
}));

const show = async (saved: object, Page: ComponentType = HomePage) => {
  vi.spyOn(sanityClient, 'fetch').mockImplementation(((query: string) =>
    query === siteContentQuery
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
const home = (...addedSections: object[]) => ({ home: { addedSections } });
const photo = (alt: string) => ({ asset: { _ref: 'image-abc123-900x1200-jpg' }, alt });
const headings = () =>
  screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

const oneOfEach = [
  {
    _key: 'a',
    _type: 'textPhotoSection',
    heading: 'Care for children',
    text: 'Gentle visits.',
    photo: photo('A child smiling'),
    buttonText: 'Read more',
    buttonOpens: '/services',
  },
  {
    _key: 'b',
    _type: 'photosSection',
    heading: 'Our rooms',
    photos: [
      { _key: '1', photo: photo('Room one'), title: 'The first room' },
      { _key: '2', title: 'No photo yet' },
    ],
  },
  {
    _key: 'c',
    _type: 'questionsSection',
    heading: 'Questions',
    background: 'dark',
    questions: [
      { _key: '1', title: 'Does it hurt?', description: 'The area is numbed first.' },
      { _key: '2', title: 'Not answered yet' },
    ],
  },
  {
    _key: 'd',
    _type: 'cardsSection',
    heading: 'New here',
    background: 'sand',
    cards: [{ _key: '1', title: 'Night guards', description: 'Made to fit.' }],
  },
  {
    _key: 'e',
    _type: 'videoSection',
    heading: 'How it works',
    video: { asset: { _ref: 'file-abc123-mp4' } },
  },
  {
    _key: 'f',
    _type: 'announcementSection',
    heading: 'Closed for Eid',
    buttonText: 'Message us',
    buttonOpens: 'whatsapp',
  },
];

describe('sections added in the dashboard', () => {
  afterEach(() => vi.useRealTimers());

  it('shows every kind, leaves out unfinished parts and can be used by everyone', async () => {
    const { container } = await show(home(...oneOfEach));
    expect(screen.getByText('Gentle visits.')).toBeInTheDocument();
    expect(screen.getByAltText('A child smiling')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read more' })).toHaveAttribute('href', '/services');
    expect(screen.getByText('The first room')).toBeInTheDocument();
    expect(screen.queryByText('No photo yet')).toBeNull();
    expect(screen.getByText('The area is numbed first.')).toBeInTheDocument();
    expect(screen.queryByText('Not answered yet')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Night guards' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play video: How it works' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Message us' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/wa\.me\//),
    );
    const { violations } = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(violations.map(({ id }) => id)).toEqual([]);
  });

  it('puts each section in its place, and one without a place at the end', async () => {
    const text = (_key: string, heading: string, place?: string) => ({
      _key,
      _type: 'textPhotoSection',
      heading,
      place,
    });
    await show(
      home(
        text('1', 'No place'),
        text('2', 'Below services', 'services'),
        text('3', 'First', 'top'),
      ),
    );
    const order = headings();
    expect(order[0]).toBe('First');
    expect(order.indexOf('Below services')).toBe(
      order.indexOf('Treatments planned around your smile') + 1,
    );
    expect(order.indexOf('No place')).toBe(order.indexOf('Your first visit') + 1);
  });

  it('shows nothing of a section that is hidden, empty, unknown or over', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-23T08:00:00Z'), toFake: ['Date'] });
    const announcement = { _type: 'announcementSection' };
    await show(
      home(
        { ...announcement, _key: '1', heading: 'Hidden one', isHidden: true },
        { ...announcement, _key: '2', heading: 'Old news', lastDay: '2026-12-22' },
        { ...announcement, _key: '3', heading: 'Still on', lastDay: '2026-12-23' },
        { _key: '4', _type: 'questionsSection', heading: 'Nothing asked' },
        { _key: '5', _type: 'somethingNew', heading: 'Unknown kind' },
      ),
    );
    expect(screen.getByText('Still on')).toBeInTheDocument();
    for (const words of ['Hidden one', 'Old news', 'Nothing asked', 'Unknown kind'])
      expect(screen.queryByText(new RegExp(words))).toBeNull();
    expect(screen.queryByText(/add a new section/)).toBeNull();
  });

  it('never opens a link that is not a web address', async () => {
    await show(
      home({
        _key: '1',
        _type: 'announcementSection',
        heading: 'News',
        buttonText: 'Open',
        buttonOpens: 'link',
        buttonLink: 'javascript:alert(1)',
      }),
    );
    expect(screen.getByText('News')).toBeInTheDocument();
    expect(screen.queryByText('Open')).toBeNull();
  });

  it('hides the homepage sections that the client switched off', async () => {
    await show({ home: { hiddenSections: ['video', 'journey'] } });
    expect(headings()).toContain('What would you like help with?');
    expect(headings()).not.toContain('See the clinic before you visit');
    expect(headings()).not.toContain('Your first visit');
  });

  it.each([
    ['aboutPage', AboutPage],
    ['servicesPage', ServicesPage],
    ['galleryPage', GalleryPage],
    ['contactPage', ContactPage],
  ] as const)('works in every place of %s', async (page, Page) => {
    await show(
      {
        [page]: {
          addedSections: sectionPlaces[page].map((place) => ({
            _key: place,
            _type: 'announcementSection',
            heading: `Added ${place}`,
            place,
          })),
        },
      },
      Page,
    );
    expect(headings().filter((heading) => heading?.startsWith('Added '))).toEqual(
      sectionPlaces[page].map((place) => `Added ${place}`),
    );
  });
});

describe('the dashboard form', () => {
  const read = (file: string) => readFileSync(`../studio/schemas/${file}.ts`, 'utf8');
  const values = (text: string) => [...text.matchAll(/value: '(\w+)'/g)].map((match) => match[1]);

  it('has the same kinds of section as the website', () => {
    const kinds = [...read('addedSections').matchAll(/'(\w+Section)'/g)].map((match) => match[1]);
    expect(kinds.sort()).toEqual(oneOfEach.map((section) => section._type).sort());
  });

  it('has the same places as the website', () => {
    const homeForm = read('homePage');
    const builtIn = homeForm.slice(
      homeForm.indexOf('builtInSections'),
      homeForm.indexOf('/** One'),
    );
    expect(['top', ...values(builtIn)]).toEqual(sectionPlaces.homePage);

    const forms = read('pages').split(/definePage\(\s*'/);
    for (const page of Object.keys(sectionPlaces) as PageWithSections[]) {
      if (page === 'homePage') continue;
      const form = forms.find((part) => part.startsWith(`${page}'`)) ?? '';
      expect(values(form.slice(form.indexOf("'addedSections'")))).toEqual(sectionPlaces[page]);
    }
  });
});
