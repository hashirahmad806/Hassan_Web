import { afterEach, expect, it, vi } from 'vitest';
import { skipsIntro } from './preloaderStore';

const screen = (isLarge: boolean, seen: string | null) => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: isLarge } as MediaQueryList);
  vi.stubGlobal('sessionStorage', { getItem: () => seen });
};
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('plays the opening animation on a computer, once per visit', () => {
  screen(true, null);
  expect(skipsIntro()).toBe(false);
  screen(true, '1');
  expect(skipsIntro()).toBe(true);
});

it('never makes a phone wait for it', () => {
  screen(false, null);
  expect(skipsIntro()).toBe(true);
});
