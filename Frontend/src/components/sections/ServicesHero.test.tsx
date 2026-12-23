import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ServicesHero } from './ServicesHero';

const renderHero = () =>
  render(
    <MemoryRouter>
      <ServicesHero />
    </MemoryRouter>,
  );

beforeEach(() => {
  const saved = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('ServicesHero', () => {
  it('shows phones a photo and does not load the video', () => {
    const { container } = renderHero();
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('img')).toHaveAttribute('src', expect.stringContaining('.webp'));
  });

  it('plays a silent video on a large screen, which visitors can pause for good', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: query.includes('min-width: 1024px'),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();

    const { container, unmount } = renderHero();
    const video = container.querySelector('video')!;
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('src', expect.stringContaining('services_top.mp4'));
    expect(play).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Pause background video' }));
    expect(pause).toHaveBeenCalled();
    unmount();

    play.mockClear();
    renderHero();
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Play background video' }));
    expect(play).toHaveBeenCalled();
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
