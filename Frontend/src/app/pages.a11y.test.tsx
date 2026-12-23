import axe from 'axe-core';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import resolveConfig from 'tailwindcss/resolveConfig';
import { describe, expect, it } from 'vitest';
import tailwindConfig from '../../tailwind.config';
import { AppProviders } from '@/app/providers';
import { AppRouter } from '@/app/router';
import { pageMeta } from '@/content/pageMeta';

const paths = [...pageMeta.map((page) => page.path), '/no-such-page'];

describe('every page can be used by everyone', () => {
  it.each(paths)('%s has no accessibility errors and its own title', async (path) => {
    const { container } = render(
      <MemoryRouter initialEntries={[path]}>
        <AppProviders>
          <AppRouter />
        </AppProviders>
      </MemoryRouter>,
    );
    await waitFor(() => expect(container.querySelector('main h1')).toBeInTheDocument(), {
      timeout: 15_000,
    });

    // Colours need a real browser. The test below checks the ones the design is made of.
    const { violations } = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(
      violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' | ')}`),
    ).toEqual([]);

    // Claims about the clinic that the doctor has not confirmed
    expect(container).not.toHaveTextContent(
      /\b3D\b|microscope|layered by hand|hand-layered|autoclave|hospital-grade|mentoring|legacy of|clinical excellence|surgeon|world-class|redefined|sanctuary/i,
    );

    const page = pageMeta.find((item) => item.path === path);
    if (page) expect(document.title).toBe(page.title);
  });

  it('gives every page a different title and description', () => {
    expect(new Set(pageMeta.map((page) => page.title)).size).toBe(pageMeta.length);
    expect(new Set(pageMeta.map((page) => page.description)).size).toBe(pageMeta.length);
  });
});

const colors = resolveConfig(tailwindConfig).theme.colors as unknown as Record<string, string>;

function contrast(first: string, second: string) {
  const [dark, light] = [first, second]
    .map((name) => {
      const hex = colors[name] ?? name;
      const [r, g, b] = [1, 3, 5]
        .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
        .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

describe('text colours can be read', () => {
  it.each([
    ['gold-deep', 'surface'],
    ['gold-deep', 'sand'],
    ['gold-deeper', 'sand'],
    ['on-surface-variant', 'surface'],
    ['on-surface-variant', 'sand'],
    ['#ffffff', 'gold-deep'],
    ['gold-accent', 'night'],
    ['cream', 'night'],
    ['outline-variant', 'night'],
    ['night', 'gold-accent'],
  ])('%s on %s', (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });
});
