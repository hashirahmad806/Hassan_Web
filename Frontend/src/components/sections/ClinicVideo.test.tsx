import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const large = () =>
  screen.getAllByRole('button', { name: /^play video/i })[0].getAttribute('aria-label')!;
const others = () =>
  within(screen.getByRole('list', { name: 'More videos' })).getAllByRole('button');
/** As if every part of the page were on the screen. */
const seeEverything = () => {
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
};

describe('ClinicVideo', () => {
  // The first visit starts with any video: here the first of the list
  beforeEach(() => {
    const saved = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    });
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('loads the video only after it is pressed, and closes again', async () => {
    await show([]);
    expect(document.querySelector('video')).toBeNull();
    expect(screen.getByText('Watch the video')).toBeInTheDocument();
    expect(screen.getByText('Inside the Treatment Room')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /treatment room/i }));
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
    seeEverything();
    await show([]);
    expect(document.querySelector('video')!.muted).toBe(true);
    expect(screen.getByRole('button', { name: 'Pause background video' })).toBeInTheDocument();
  });

  it('shows the videos of the doctor and lets visitors play another one in the same place', async () => {
    await show([
      { _id: 'a', title: 'Whitening day', videoUrl: 'https://cdn.sanity.io/files/a.mp4' },
      { _id: 'b', title: 'Only a page', link: 'https://example.com/video' },
    ]);
    expect(large()).toBe('Play video: Whitening day');
    expect(others()).toHaveLength(3);
    expect(screen.queryByRole('button', { name: /only a page/i })).toBeNull();

    fireEvent.click(others()[0]);
    expect(
      screen.getByRole('group', { name: 'Video: Inside the Treatment Room' }),
    ).toBeInTheDocument();
    expect(others()[0]).toHaveAccessibleName('Play video: Whitening day');
  });

  it('starts with the next video on every visit, and with the first one after the last', async () => {
    seeEverything();
    const seen: string[] = [];
    for (let visit = 0; visit < 4; visit += 1) {
      await show([]);
      seen.push(large());
      cleanup();
    }
    expect(new Set(seen.slice(0, 3)).size).toBe(3);
    expect(seen[3]).toBe(seen[0]);
  });

  it('leaves out built-in videos that the doctor hides', async () => {
    vi.spyOn(content, 'usePage').mockReturnValue({
      hiddenVideos: ['clinic', 'checkup', 'treatment'],
    } as never);
    await show([
      { _id: 'a', title: 'Whitening day', videoUrl: 'https://cdn.sanity.io/files/a.mp4' },
    ]);
    expect(large()).toBe('Play video: Whitening day');
    expect(screen.queryByRole('list', { name: 'More videos' })).toBeNull();
    cleanup();
    await show([]);
    expect(screen.queryByRole('heading')).toBeNull();
  });
});
