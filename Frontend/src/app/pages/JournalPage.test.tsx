import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { sanityClient } from '@/lib/sanity/client';
import JournalPage from './JournalPage';
import ArticlePage from './ArticlePage';

const implantPost = {
  _id: 'p1',
  _type: 'post',
  title: 'Caring for a new implant',
  slug: { current: 'caring-for-a-new-implant' },
  publishedAt: '2026-12-01T09:00:00Z',
  category: 'implants',
  excerpt: 'What to do in the first week.',
  readTimeMinutes: 3,
};

const kidsPost = {
  ...implantPost,
  _id: 'p2',
  title: 'First dental visit',
  slug: { current: 'first-dental-visit' },
  category: 'pediatric',
};

function mockSanity(value: unknown) {
  vi.mocked(sanityClient.fetch).mockResolvedValue(value as never);
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/journal/:slug" element={<ArticlePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Journal page', () => {
  it('lists articles published in Sanity and links each to its own page', async () => {
    mockSanity([implantPost]);
    renderAt('/journal');

    const link = await screen.findByRole('link', { name: 'Caring for a new implant' });
    expect(link).toHaveAttribute('href', '/journal/caring-for-a-new-implant');
    expect(screen.getByText('What to do in the first week.')).toBeInTheDocument();
    expect(screen.getByText('3 min read')).toBeInTheDocument();
  });

  it('filters articles by dental topic', async () => {
    mockSanity([implantPost, kidsPost]);
    renderAt('/journal');

    fireEvent.click(await screen.findByRole('button', { name: "Children's Dentistry" }));

    expect(screen.getByRole('link', { name: 'First dental visit' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Caring for a new implant' })).not.toBeInTheDocument();
  });

  it('says articles are coming soon when none are published', async () => {
    mockSanity([]);
    renderAt('/journal');
    expect(await screen.findByText('New articles coming soon')).toBeInTheDocument();
  });

  it('offers a retry when articles cannot be loaded', async () => {
    renderAt('/journal');
    const retry = await screen.findByRole('button', { name: 'Try again' });

    mockSanity([implantPost]);
    fireEvent.click(retry);
    expect(await screen.findByRole('link', { name: 'Caring for a new implant' })).toBeInTheDocument();
  });
});

describe('Article page', () => {
  it('shows the full article, including headings and tip boxes', async () => {
    mockSanity({
      ...implantPost,
      body: [
        {
          _type: 'block',
          _key: 'a',
          style: 'h2',
          markDefs: [],
          children: [{ _type: 'span', _key: 'a1', text: 'The first day', marks: [] }],
        },
        {
          _type: 'block',
          _key: 'b',
          style: 'normal',
          markDefs: [],
          children: [{ _type: 'span', _key: 'b1', text: 'Rest and avoid hot drinks.', marks: [] }],
        },
        { _type: 'dentalCallout', _key: 'c', type: 'warning', title: 'Bleeding', message: 'Call the clinic.' },
      ],
    });
    renderAt('/journal/caring-for-a-new-implant');

    expect(await screen.findByRole('heading', { level: 1, name: 'Caring for a new implant' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'The first day' })).toBeInTheDocument();
    expect(screen.getByText('Rest and avoid hot drinks.')).toBeInTheDocument();
    expect(screen.getByText('Call the clinic.')).toBeInTheDocument();
    expect(document.title).toContain('Caring for a new implant');
  });

  it('explains when an article does not exist', async () => {
    mockSanity(null);
    renderAt('/journal/nope');
    expect(await screen.findByText('Article not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /all articles/i })).toHaveAttribute('href', '/journal');
  });
});
