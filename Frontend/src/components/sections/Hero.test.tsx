import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Hero } from '@/components/sections/Hero';
import { heroContent } from '@/content';

// ---- Stub heavy dependencies that are irrelevant to behavioral seams ----

beforeAll(() => {
  Object.defineProperty(HTMLVideoElement.prototype, 'play', {
    configurable: true,
    value: vi.fn().mockResolvedValue(undefined),
  });

  global.IntersectionObserver = class IntersectionObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    constructor(_callback: any, _options?: any) {}
  } as any;
});

// GSAP — stubs out the timeline to avoid ScrollTrigger issues in jsdom
vi.mock('@/animations/gsap', () => ({
  createHeroTimeline: () => ({ kill: vi.fn() }),
}));

// Preloader store — assume intro already seen so no animation delay
vi.mock('@/store/preloaderStore', () => ({
  usePreloaderStore: () => true,
}));

function renderHero() {
  return render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  );
}

describe('Hero', () => {
  it('shows facts a visiting doctor can check', () => {
    renderHero();
    expect(screen.getByText('3+ years')).toBeInTheDocument();
    expect(screen.getByText('3 published papers').closest('a')).toHaveAttribute(
      'href',
      '/research',
    );
    expect(screen.getByText('Peshawar').closest('a')).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:/),
    );
    expect(screen.getByText('Mon – Fri')).toBeInTheDocument();
  });

  it('claims no accreditation, award, rating or number of smiles until the client adds one', () => {
    const { container } = renderHero();
    expect(container).not.toHaveTextContent(/AACD|FRACDS|accredit|certified|award|rating|smiles\b/i);
  });

  it('has one main heading and buttons to book and call', () => {
    renderHero();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('link', { name: heroContent.primaryCta })).toHaveAttribute(
      'href',
      '/contact',
    );
    expect(screen.getByRole('link', { name: /^Call \+92/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^tel:/),
    );
  });
});
