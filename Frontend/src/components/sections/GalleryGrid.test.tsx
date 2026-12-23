import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { sanityClient } from '@/lib/sanity/client';
import { useGalleryStore } from '@/store';
import { GalleryGrid } from './GalleryGrid';

const image = (id: string, alt: string) => ({
  asset: { _type: 'reference', _ref: `image-${id}-800x600-jpg` },
  alt,
});

const veneers = {
  _id: 'c1',
  caseTitle: 'Upper veneers',
  procedureCategory: 'veneers',
  beforeImage: image('aaa', 'Worn front teeth'),
  afterImage: image('bbb', 'Even front teeth'),
  duration: '2 visits',
  notes: 'Six thin veneers.',
};

/** Answers each query with the documents of the type it asks for. */
function mockSanity(byType: Record<string, unknown[]>) {
  vi.mocked(sanityClient.fetch).mockImplementation(((query: string) => {
    const type = query.match(/_type == "(\w+)"/)?.[1] ?? '';
    return Promise.resolve(byType[type] ?? []);
  }) as never);
}

function renderGrid() {
  useGalleryStore.setState({ activeCategory: 'All' });
  return render(
    <MemoryRouter>
      <GalleryGrid />
    </MemoryRouter>,
  );
}

describe('Gallery page content from Sanity', () => {
  it('shows both photos of a before and after case', async () => {
    mockSanity({ galleryCase: [veneers] });
    renderGrid();

    expect(await screen.findByRole('heading', { name: 'Upper veneers' })).toBeInTheDocument();
    expect(screen.getByAltText('Worn front teeth')).toBeInTheDocument();
    expect(screen.getByAltText('Even front teeth')).toBeInTheDocument();
    expect(screen.getByText('Before')).toBeInTheDocument();
    expect(screen.getByText('After')).toBeInTheDocument();
    expect(screen.getByText('Six thin veneers.')).toBeInTheDocument();
    expect(screen.queryByText('Complete Smile Design')).not.toBeInTheDocument();
  });

  it('filters cases by the treatments that have been added', async () => {
    mockSanity({
      galleryCase: [veneers, { ...veneers, _id: 'c2', caseTitle: 'Single implant', procedureCategory: 'implants' }],
    });
    renderGrid();

    fireEvent.click(await screen.findByRole('button', { name: 'Dental Implants' }));

    // The old list fades out before the filtered one appears
    await vi.waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Upper veneers' })).toBeNull();
      expect(screen.getByRole('heading', { name: 'Single implant' })).toBeInTheDocument();
    });
  });

  it('shows a review with its real rating and only marks verified patients as verified', async () => {
    mockSanity({
      testimonial: [
        { _id: 'r1', patientName: 'Ayesha K.', quote: 'Kind and careful.', rating: 4, verifiedPatient: false },
      ],
    });
    renderGrid();

    const review = (await screen.findByText('Ayesha K.')).closest('article')!;
    expect(screen.getByRole('heading', { name: /What patients say/ })).toBeInTheDocument();
    expect(within(review).getByLabelText('4 out of 5 stars')).toBeInTheDocument();
    expect(within(review).queryByText(/verified/i)).not.toBeInTheDocument();
  });

  it('shows no cases, sample photos or reviews until there is a real one', async () => {
    mockSanity({});
    const { container } = renderGrid();
    await vi.waitFor(() => expect(sanityClient.fetch).toHaveBeenCalled());
    expect(container.querySelector('#cases')).toBeNull();
    expect(screen.queryByRole('navigation', { name: 'More from the gallery' })).toBeNull();
    expect(screen.queryByRole('heading', { name: /What patients say/ })).toBeNull();
    expect(screen.getByRole('heading', { name: /Inside the clinic/ })).toBeInTheDocument();
  });

  it('leaves out a case or review that is still being filled in', async () => {
    mockSanity({
      galleryCase: [veneers, { _id: 'c3', caseTitle: 'No photos yet' }],
      testimonial: [{ _id: 't1' }],
    });
    renderGrid();
    expect(await screen.findByRole('heading', { name: 'Upper veneers' })).toBeInTheDocument();
    expect(screen.queryByText('No photos yet')).not.toBeInTheDocument();
  });
});
