import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/pages/HomePage';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { LocationSection } from '@/components/sections/LocationSection';
import { sanityClient } from '@/lib/sanity/client';

vi.mock('@/store/preloaderStore', () => ({
  usePreloaderStore: (select?: (state: { hasSeenIntro: boolean }) => unknown) =>
    select ? select({ hasSeenIntro: true }) : { hasSeenIntro: true },
}));

const publish = (content: {
  home?: object | null;
  contact?: object | null;
  contactPage?: object;
}) =>
  vi
    .spyOn(sanityClient, 'fetch')
    .mockResolvedValue({ home: null, contact: null, ...content } as never);

const renderHome = () =>
  render(
    <MemoryRouter>
      <SiteContentProvider>
        <HomePage />
      </SiteContentProvider>
    </MemoryRouter>,
  );

const builtInHeading = /^A healthy smile,/;

afterEach(() => vi.useRealTimers());

describe('homepage content from the dashboard', () => {
  it('shows the text the client published', async () => {
    publish({
      home: {
        heroHeading: 'Gentle dentistry in Peshawar',
        aboutParagraph1: 'I have looked after families since 2023.',
        bannerButton: 'Visit us',
        heroStats: [{ _key: 'a', value: '250', label: 'Patients', sub: 'Treated' }],
      },
      contactPage: {
        visitSteps: [{ _key: 'b', title: 'Say hello', description: 'We listen first.' }],
      },
    });
    renderHome();
    expect(await screen.findByRole('heading', { level: 1, name: /^Gentle dentistry in Peshawar/ })).toBeInTheDocument();
    expect(screen.getByText('I have looked after families since 2023.')).toBeInTheDocument();
    expect(screen.getByText('Visit us')).toBeInTheDocument();
    expect(screen.getByText('250')).toBeInTheDocument();
    expect(screen.getByText('Say hello')).toBeInTheDocument();
  });

  it('shows the photo the client published with its description', async () => {
    publish({
      home: {
        heroPhoto: { asset: { _ref: 'image-abc123-900x1200-jpg' }, alt: 'Doctor smiling' },
      },
    });
    renderHome();
    expect(await screen.findByAltText('Doctor smiling')).toHaveAttribute(
      'src',
      expect.stringContaining('abc123-900x1200.jpg'),
    );
  });

  it('keeps the built-in text for anything left empty', async () => {
    publish({ home: { heroHeading: '   ', heroStats: [], bannerHeading: 'New banner' } });
    renderHome();
    expect(await screen.findByText('New banner')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: builtInHeading })).toBeInTheDocument();
    expect(screen.getByText('3+ years')).toBeInTheDocument();
  });

  it('shows the built-in homepage when Sanity cannot be reached', async () => {
    renderHome();
    expect(await screen.findByRole('heading', { level: 1, name: builtInHeading })).toBeInTheDocument();
  });

  it('does not wait more than 1.5 seconds for Sanity', () => {
    vi.useFakeTimers();
    vi.spyOn(sanityClient, 'fetch').mockReturnValue(new Promise(() => {}) as never);
    renderHome();
    expect(screen.queryByLabelText(builtInHeading)).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByRole('heading', { level: 1, name: builtInHeading })).toBeInTheDocument();
  });
});

describe('contact details from the dashboard', () => {
  it('uses the new numbers in every link, however they were typed', async () => {
    publish({ contact: { phone: '+92 (300) 111-2222', whatsapp: '+92 300-333 4444' } });
    const { container } = renderHome();
    await waitFor(() =>
      expect(screen.getAllByText('+92 (300) 111-2222').length).toBeGreaterThan(0),
    );
    const links = [...container.querySelectorAll('a')].map(
      (link) => link.getAttribute('href') ?? '',
    );
    const calls = links.filter((href) => href.startsWith('tel:'));
    const chats = links.filter((href) => href.includes('wa.me'));
    expect(calls.length).toBeGreaterThan(0);
    expect(new Set(calls)).toEqual(new Set(['tel:+923001112222']));
    expect(chats.length).toBeGreaterThan(0);
    expect(chats.every((href) => href.startsWith('https://wa.me/923003334444'))).toBe(true);
  });

  it('shows the same opening hours at the top, in the footer and on the contact page', async () => {
    publish({ contact: { hours: [{ _key: 'h', day: 'Every day', time: '8 AM – 4 PM' }] } });
    render(
      <MemoryRouter>
        <SiteContentProvider>
          <HomePage />
          <LocationSection />
        </SiteContentProvider>
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getAllByText('8 AM – 4 PM')).toHaveLength(3));
  });

  it('ignores a link that is not a web address', async () => {
    publish({ contact: { mapsUrl: 'javascript:alert(1)', email: 'new@example.com' } });
    render(
      <SiteContentProvider>
        <LocationSection />
      </SiteContentProvider>,
    );
    await act(async () => {});
    expect(screen.getByText('Open in Google Maps').closest('a')).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/maps\.google\.com/),
    );
  });
});

describe('homepage fields', () => {
  it('are the same in the website and in the dashboard form', async () => {
    const { homeFields } = await import('@/content/SiteContentProvider');
    const { readFileSync } = await import('node:fs');
    const form = readFileSync('../studio/schemas/homePage.ts', 'utf8');
    const inForm = [
      ...form.matchAll(
        /^ {4}(?:photo|line|paragraph|numbers|titledItems|shortTexts|serviceCards|concernList|addedSections|hiddenSections)\(\s*'(\w+)'/gm,
      ),
    ].map((match) => match[1]);
    expect(inForm.sort()).toEqual([...homeFields].sort());
  });
});
