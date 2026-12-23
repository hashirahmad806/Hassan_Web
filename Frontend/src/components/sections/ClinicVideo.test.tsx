import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as content from '@/content/SiteContentProvider';
import * as services from '@/lib/sanity/services';
import { ClinicVideo } from './ClinicVideo';

const show = async (reels: object[]) => {
  vi.spyOn(services, 'fetchSanityReels').mockResolvedValue({ data: reels } as never);
  render(
    <MemoryRouter>
      <ClinicVideo />
    </MemoryRouter>,
  );
  await act(async () => {});
};

describe('ClinicVideo', () => {
  afterEach(() => vi.restoreAllMocks());

  it('loads the video only after it is pressed, and closes again', async () => {
    await show([]);
    expect(document.querySelector('video')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /play video/i }));
    expect(screen.getByRole('group').querySelector('video')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close video' }));
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('plays a silent preview on a large screen while it is in view', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      () =>
        ({
          matches: true,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private report: IntersectionObserverCallback) {}
        observe(target: Element) {
          this.report([{ target, isIntersecting: true }] as never, this as never);
        }
        unobserve() {}
        disconnect() {}
      },
    );
    await show([]);
    expect(document.querySelector('video')!.muted).toBe(true);
    expect(screen.getByRole('button', { name: 'Pause background video' })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('keeps the look around the clinic when the doctor adds other videos', async () => {
    await show([
      { _id: 'a', title: 'Whitening day', videoUrl: 'https://cdn.sanity.io/files/a.mp4' },
    ]);
    fireEvent.click(screen.getByRole('button', { name: /treatment room/i }));
    expect(
      screen.getByRole('group', { name: 'Video: Inside the Treatment Room' }),
    ).toBeInTheDocument();
  });

  it("shows the doctor's newest video when he hides the built-in one", async () => {
    vi.spyOn(content, 'usePage').mockReturnValue({ hiddenVideos: ['clinic'] } as never);
    await show([
      { _id: 'a', title: 'Whitening day', videoUrl: 'https://cdn.sanity.io/files/a.mp4' },
      { _id: 'b', title: 'Second', videoUrl: 'https://cdn.sanity.io/files/b.mp4' },
    ]);
    expect(screen.getByRole('button', { name: /whitening day/i })).toBeInTheDocument();
  });
});
