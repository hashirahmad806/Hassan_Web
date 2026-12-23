import '@testing-library/jest-dom';
import { beforeEach, vi } from 'vitest';
import { sanityClient } from '@/lib/sanity/client';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

global.IntersectionObserver = class IntersectionObserver {
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  constructor() {}
} as unknown as typeof IntersectionObserver;

global.ResizeObserver = class ResizeObserver {
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  constructor() {}
} as unknown as typeof ResizeObserver;

// Tests must never reach the real Sanity project. Individual tests override this.
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  vi.spyOn(sanityClient, 'fetch').mockRejectedValue(new Error('Sanity is not available in tests'));
});
