import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ServicesHero } from './ServicesHero';

const renderHero = () =>
  render(
    <MemoryRouter>
      <ServicesHero />
    </MemoryRouter>,
  );

afterEach(() => vi.restoreAllMocks());

describe('ServicesHero', () => {
  it('shows phones a photo and does not load the video', () => {
    const { container } = renderHero();
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('img')).toHaveAttribute('src', expect.stringContaining('.webp'));
  });

  it('plays a silent video on a large screen', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: query.includes('min-width: 1024px') && query.includes('no-preference'),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );
    const { container } = renderHero();
    const video = container.querySelector('video')!;
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('src', expect.stringContaining('services_top.mp4'));
  });

  it('has one heading that reads as a sentence, and links to booking and the treatments', () => {
    renderHero();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The Craft of Dentistry');
    expect(screen.getByRole('link', { name: 'Book Consultation' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'See all treatments' })).toHaveAttribute(
      'href',
      '#treatment-directory',
    );
    expect(screen.getByText('Years of experience')).toBeInTheDocument();
  });
});
