import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as provider from '@/content/SiteContentProvider';
import { About } from './About';

const show = () =>
  render(
    <MemoryRouter>
      <About />
    </MemoryRouter>,
  );

describe('About accreditations', () => {
  afterEach(() => vi.restoreAllMocks());

  it('are hidden from visitors while there are none', () => {
    show();
    expect(screen.queryByText('Professional accreditations')).toBeNull();
  });

  it('are shown once the client adds one', () => {
    const home = provider.builtInHome;
    vi.spyOn(provider, 'useHomeContent').mockReturnValue({ ...home, accreditations: ['PMDC'] });
    show();
    expect(screen.getByText('Professional accreditations')).toBeInTheDocument();
    expect(screen.getByText('PMDC')).toBeInTheDocument();
  });
});
