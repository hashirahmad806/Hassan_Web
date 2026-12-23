import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as provider from '@/content/SiteContentProvider';
import { ConcernChooser } from './ConcernChooser';

const show = () =>
  render(
    <MemoryRouter>
      <ConcernChooser />
    </MemoryRouter>,
  );
const message = () =>
  decodeURIComponent(
    screen.getByRole('link', { name: 'Ask on WhatsApp' }).getAttribute('href') ?? '',
  );

describe('ConcernChooser', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the treatment for the chosen concern and writes the message', () => {
    show();
    fireEvent.click(screen.getByRole('radio', { name: 'Crooked teeth' }));
    expect(screen.getByRole('heading', { name: 'Clear aligners' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About this treatment' })).toHaveAttribute(
      'href',
      '/services#orthodontics',
    );
    expect(message()).toContain('https://wa.me/923349295638');
    expect(message()).toContain('Crooked teeth');

    fireEvent.click(screen.getByRole('radio', { name: 'A missing tooth' }));
    expect(screen.getByRole('heading', { name: 'Dental implant' })).toBeInTheDocument();
    expect(message()).not.toContain('Crooked teeth');
  });

  it('keeps working when the doctor removes concerns or their treatment group', () => {
    const home = provider.builtInHome;
    vi.spyOn(provider, 'useHomeContent').mockReturnValue({
      ...home,
      concerns: [{ _key: 'a', title: 'Bad breath', treatment: '', description: '', opens: 'gone' }],
    });
    show();
    expect(screen.getByRole('radio', { name: 'Bad breath' })).toBeChecked();
    expect(message()).toContain('Bad breath');
    expect(screen.getByRole('link', { name: 'About this treatment' })).toHaveAttribute(
      'href',
      '/services',
    );
  });
});
