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
    expect(
      screen.getByText(
        'Toll Plaza, adjacent to Ring Road, near Hayatabad, Achini Meira, Peshawar 25000, Pakistan',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps?cid=326169054769329935',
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
    expect(screen.getAllByText('03:00 PM – 08:00 PM')).toHaveLength(2);
    expect(screen.getAllByText('Closed')).toHaveLength(2);
    expect(screen.getByText(/special appointment/)).toBeInTheDocument();
  });
});
