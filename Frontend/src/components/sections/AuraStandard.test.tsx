import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as provider from '@/content/SiteContentProvider';
import { AuraStandard } from './AuraStandard';

describe('AuraStandard accreditations', () => {
  afterEach(() => vi.restoreAllMocks());

  it('hides the whole bar from visitors while there are none', () => {
    render(<AuraStandard />);
    expect(screen.getByText('The Aura Standard')).toBeInTheDocument();
    expect(screen.queryByText('Professional Accreditations')).toBeNull();
  });

  it('shows the bar once the client adds one', () => {
    const home = provider.builtInHome;
    vi.spyOn(provider, 'useHomeContent').mockReturnValue({ ...home, accreditations: ['PMDC'] });
    render(<AuraStandard />);
    expect(screen.getByText('Professional Accreditations')).toBeInTheDocument();
    expect(screen.getByText('PMDC')).toBeInTheDocument();
  });
});
