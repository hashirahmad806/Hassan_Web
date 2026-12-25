import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { sanityClient } from '@/lib/sanity/client';
import ResearchPage from './ResearchPage';

const publish = (content: { papers?: object[]; posts?: object[]; awards?: object[] }) =>
  vi
    .spyOn(sanityClient, 'fetch')
    .mockResolvedValue({ papers: [], posts: [], awards: [], ...content } as never);

const renderPage = async () => {
  render(
    <MemoryRouter>
      <ResearchPage />
    </MemoryRouter>,
  );
  await act(async () => {});
};

const paper = (id: string, extra: object = {}) => ({
  _id: id,
  title: `Paper ${id}`,
  authors: ['Muhammad Hassan'],
  ...extra,
});

describe('ResearchPage', () => {
  it('shows what the doctor published: papers, posts and awards', async () => {
    publish({
      papers: [
        paper('a', {
          journal: 'Dental Journal',
          year: 2025,
          abstract: 'We asked 200 dentists.',
          link: 'https://doi.org/10.1/a',
          pdfUrl: 'https://cdn.example/a.pdf',
        }),
      ],
      posts: [
        {
          _id: 'p',
          title: 'What I learned in Lahore',
          kind: 'Talk or conference',
          date: '2026-05-04',
          link: 'https://www.linkedin.com/posts/x',
          text: 'A short note.',
        },
      ],
      awards: [{ _id: 'w', title: 'Best poster', institution: 'City College', year: 2024 }],
    });
    await renderPage();

    const article = screen.getByRole('article', { name: 'Paper a' });
    expect(within(article).getByText('Dental Journal')).toBeInTheDocument();
    expect(within(article).getByText('We asked 200 dentists.')).toBeInTheDocument();
    expect(within(article).getByRole('link', { name: /read the paper/i })).toHaveAttribute(
      'href',
      'https://doi.org/10.1/a',
    );
    expect(within(article).getByRole('link', { name: /pdf/i })).toHaveAttribute(
      'href',
      'https://cdn.example/a.pdf',
    );
    expect(screen.getByRole('link', { name: /view on linkedin/i })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/posts/x',
    );
    expect(screen.getByText('4 May 2026')).toBeInTheDocument();
    expect(screen.getByText('Best poster')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '1 publication' })).toBeInTheDocument();
  });

  it('links to the Google Scholar profile, also while there are no papers', async () => {
    publish({});
    await renderPage();
    expect(screen.getByRole('link', { name: /google scholar profile/i })).toHaveAttribute(
      'href',
      'https://scholar.google.com/citations?user=HJX5X5QAAAAJ',
    );
  });

  it('shows a paper that has only a title and author, without empty labels', async () => {
    publish({ papers: [paper('a')] });
    await renderPage();
    const article = screen.getByRole('article', { name: 'Paper a' });
    expect(within(article).queryByRole('link')).toBeNull();
    expect(within(article).queryByText(/summary/i)).toBeNull();
    expect(article.textContent).not.toMatch(/undefined|null/);
  });

  it('shortens a long author list but always shows the doctor', async () => {
    const others = Array.from({ length: 24 }, (_, i) => `Author ${i + 1}`);
    publish({ papers: [paper('a', { authors: [...others, 'Dr. Muhammad Hassan (Peshawar)'] })] });
    await renderPage();
    const article = screen.getByRole('article', { name: 'Paper a' });
    expect(within(article).getByText(/Dr\. Muhammad Hassan/)).toBeInTheDocument();
    expect(screen.queryByText(/Author 20/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show all 25 authors' }));
    expect(screen.getByText(/Author 20/)).toBeInTheDocument();
  });

  it('leaves out unfinished items, empty sections and unsafe links', async () => {
    publish({
      papers: [paper('a', { link: 'javascript:alert(1)' }), { _id: 'b' }],
      posts: [{ _id: 'p', title: 'No link yet' }],
    });
    await renderPage();
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.queryByRole('link', { name: /read the paper/i })).toBeNull();
    expect(screen.queryByText('Posts, talks & news')).toBeNull();
    expect(screen.queryByText('Degrees & awards')).toBeNull();
  });

  it('does not bring built-in papers back after the doctor removes them all', async () => {
    publish({});
    await renderPage();
    expect(screen.queryByRole('article')).toBeNull();
    expect(screen.getByText(/no publications yet/i)).toBeInTheDocument();
  });

  it('shows the built-in papers when Sanity cannot be reached, and no unproven awards', async () => {
    await renderPage();
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText(/Gold Medal/i)).toBeNull();
    expect(screen.queryByText('Degrees & awards')).toBeNull();
  });

  it('offers search and topics once the list is long', async () => {
    publish({
      papers: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) =>
        paper(id, { topic: id === 'a' ? 'Implants' : 'Orthodontics' }),
      ),
    });
    await renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Implants' }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'All topics' }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'paper c' } });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });
    expect(screen.getByText(/nothing matches/i)).toBeInTheDocument();
  });

  it('copies the citation', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    publish({ papers: [paper('a', { citation: 'Hassan, M. (2025). Paper a.' })] });
    await renderPage();
    fireEvent.click(screen.getByRole('button', { name: /copy citation/i }));
    expect(writeText).toHaveBeenCalledWith('Hassan, M. (2025). Paper a.');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });
});
