import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { sanityClient } from '@/lib/sanity/client';
import { ClinicalExperiences } from './ClinicalExperiences';
import { clinicalExperiencesContent } from '@/content';

function renderSection() {
  return render(
    <MemoryRouter>
      <ClinicalExperiences />
    </MemoryRouter>,
  );
}

const play = (title: string) =>
  fireEvent.click(screen.getByRole('button', { name: `Play video: ${title}` }));

describe('Gallery videos', () => {
  it('shows a cover for each built-in video and loads no video until one is played', () => {
    const { container } = renderSection();
    expect(
      screen.getByRole('heading', { name: /Surgical Artistry & In-Practice Care/ }),
    ).toBeInTheDocument();
    clinicalExperiencesContent.items.forEach(({ title }) =>
      expect(screen.getByRole('button', { name: `Play video: ${title}` })).toBeInTheDocument(),
    );
    expect(container.querySelectorAll('article img')).toHaveLength(3);
    expect(document.querySelector('video, iframe')).toBeNull();
    expect(document.body.textContent).not.toMatch(/4K|60 ?FPS|ultra-high/i);
  });

  it('plays a video with ways to book, and returns to its cover when closed', () => {
    renderSection();
    const cover = screen.getByRole('button', { name: 'Play video: Inside the Treatment Room' });
    cover.focus();
    fireEvent.click(cover);

    expect(screen.getByRole('dialog', { name: 'Inside the Treatment Room' })).toBeInTheDocument();
    expect(document.querySelector('video')).toHaveAttribute('controls');
    expect(screen.getByRole('link', { name: 'Book a consultation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/923349295638'),
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(cover).toHaveFocus();
  });
});

describe('Videos added in Sanity', () => {
  const reel = {
    _id: 'r1',
    _type: 'reel',
    title: 'Veneers in two visits',
    link: 'https://www.instagram.com/reel/Abc_12-x/?igsh=xyz',
  };
  const save = (...reels: object[]) =>
    vi.mocked(sanityClient.fetch).mockResolvedValue(reels as never);

  it('replaces the built-in videos and plays from the pasted link', async () => {
    save(reel);
    renderSection();
    await screen.findByRole('heading', { name: /Veneers in two visits/ });
    expect(screen.queryByText(clinicalExperiencesContent.items[0].title)).not.toBeInTheDocument();

    play('Veneers in two visits');
    expect(screen.getByTitle('Instagram video: Veneers in two visits')).toHaveAttribute(
      'src',
      'https://www.instagram.com/reel/Abc_12-x/embed/',
    );
  });

  it('plays an uploaded file, with or without a link', async () => {
    save({ ...reel, link: undefined, videoUrl: 'https://cdn.sanity.io/files/p/d/clip.mp4' });
    renderSection();
    await screen.findByRole('heading', { name: /Veneers in two visits/ });
    play('Veneers in two visits');
    expect(document.querySelector('[role=dialog] video')).toHaveAttribute(
      'src',
      'https://cdn.sanity.io/files/p/d/clip.mp4',
    );
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('opens a video that cannot play here on its own platform', async () => {
    save({ ...reel, link: 'https://vm.tiktok.com/ZMabc/' });
    renderSection();
    expect(
      await screen.findByRole('link', { name: /Veneers in two visits.*opens on TikTok/ }),
    ).toHaveAttribute('href', 'https://vm.tiktok.com/ZMabc/');
  });

  it('leaves out a video that is still being filled in', async () => {
    save(reel, { _id: 'r2', title: 'No link yet' });
    renderSection();
    await screen.findByRole('heading', { name: /Veneers in two visits/ });
    expect(screen.queryByText('No link yet')).not.toBeInTheDocument();
  });
});
