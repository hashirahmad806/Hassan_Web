import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Footer } from '@/components/layout/Footer';
import { LocationSection } from './LocationSection';

describe('LocationSection', () => {
  it('can be linked to from the menu', () => {
    const { rerender } = render(<LocationSection />);
    const section = screen.getByRole('region', { name: 'Visit the clinic' });
    expect(section).toHaveAttribute('id', 'location');
    rerender(<LocationSection id="clinic" />);
    expect(section).toHaveAttribute('id', 'clinic');
  });

  it('tells patients where the clinic is and how to reach it', () => {
    render(<LocationSection />);
    expect(screen.getByText('ASH Aesthetics, 2nd Floor, GS Tower')).toBeInTheDocument();
    expect(screen.getByText('University Road, Peshawar, Pakistan')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/maps\.google\.com/),
    );
    expect(screen.getByRole('link', { name: 'Message on WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/wa\.me\/923349295638/),
    );
    expect(screen.getByRole('link', { name: '+92 334 9295638' })).toHaveAttribute(
      'href',
      'tel:+923349295638',
    );
  });

  it('shows the same opening hours as the footer', () => {
    render(
      <MemoryRouter>
        <LocationSection />
        <Footer />
      </MemoryRouter>,
    );
    expect(screen.getAllByText('09:00 AM – 07:00 PM')).toHaveLength(2);
    expect(screen.getAllByText('10:00 AM – 06:00 PM')).toHaveLength(2);
  });
});
