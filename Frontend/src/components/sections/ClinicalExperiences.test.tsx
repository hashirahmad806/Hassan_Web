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
      screen.getByRole('heading', { name: /Inside the clinic, on video/ }),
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

    const player = screen.getByRole('group', { name: 'Video: Inside the Treatment Room' });
    expect(player.closest('article')).not.toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(player.querySelector('video')).toHaveAttribute('controls');
    expect(screen.getByRole('link', { name: 'Book Consultation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/923349295638'),
    );

    fireEvent.keyDown(player, { key: 'Escape' });
    expect(document.querySelector('video')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Play video: Inside the Treatment Room' }),
    ).toHaveFocus();
  });

  it('plays one video at a time', () => {
    renderSection();
    play('Inside the Treatment Room');
    play('Precision at the Chair');
    expect(screen.getAllByRole('group', { name: /^Video: / })).toHaveLength(1);
    expect(
      screen.getByRole('group', { name: 'Video: Precision at the Chair' }),
    ).toBeInTheDocument();
  });

  it('opens the full screen only with a double-click or the button', () => {
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.assign(HTMLElement.prototype, { requestFullscreen });
    renderSection();
    play('Inside the Treatment Room');
    expect(requestFullscreen).not.toHaveBeenCalled();
    fireEvent.doubleClick(document.querySelector('video')!);
    expect(requestFullscreen).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Full screen' }));
    expect(requestFullscreen).toHaveBeenCalledTimes(2);
    delete (HTMLElement.prototype as Partial<HTMLElement>).requestFullscreen;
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

  it('comes before the built-in videos, which stay, and plays from the pasted link', async () => {
    save(reel);
    renderSection();
    await screen.findByRole('heading', { name: /Veneers in two visits/ });
    expect(
      screen.getAllByRole('button', { name: /^Play video/ }).map(({ textContent }) => textContent),
    ).toEqual(
      ['Veneers in two visits', ...clinicalExperiencesContent.items.map(({ title }) => title)].map(
        (title) => `Play video: ${title}`,
      ),
    );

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
    expect(document.querySelector('[role=group] video')).toHaveAttribute(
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

  it('keeps every earlier video when more are added', async () => {
    const many = Array.from({ length: 9 }, (_, i) => ({
      ...reel,
      _id: `n${i}`,
      title: `Clip ${i}`,
    }));
    save(...many);
    renderSection();
    await screen.findByRole('heading', { name: 'Play video: Clip 0' });
    expect(screen.getAllByRole('article')).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: 'Show 6 more' }));
    expect(screen.getAllByRole('article')).toHaveLength(12);
  });

  it('finds a cover when none was added, and shows the video itself if that fails', async () => {
    const autoCover = { asset: { _ref: 'image-abc-100x200-jpg' } };
    save(reel, {
      ...reel,
      _id: 'r2',
      title: 'Own file',
      videoUrl: 'https://x.test/a.mp4',
      autoCover,
    });
    const { container } = renderSection();
    await screen.findByRole('heading', { name: /Own file/ });
    const covers = container.querySelectorAll<HTMLImageElement>('article img');
    expect(covers[0].getAttribute('src')).toBe(
      `/api/video-cover?link=${encodeURIComponent('https://www.instagram.com/p/Abc_12-x/')}`,
    );
    expect(covers[1].src).toContain('abc-100x200.jpg');
    fireEvent.error(covers[1]);
    expect(container.querySelector('article video')).toHaveAttribute(
      'src',
      'https://x.test/a.mp4#t=1',
    );
  });

  it('leaves out a video that is still being filled in', async () => {
    save(reel, { _id: 'r2', title: 'No link yet' });
    renderSection();
    await screen.findByRole('heading', { name: /Veneers in two visits/ });
    expect(screen.queryByText('No link yet')).not.toBeInTheDocument();
  });
});
