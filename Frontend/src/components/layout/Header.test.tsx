import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Header } from './Header';

describe('Header & Mega-Menu Navigation', () => {
  const renderHeader = (initialRoute = '/') => {
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <Header />
      </MemoryRouter>
    );
  };

  it('renders brand hallmark and doctor title', () => {
    renderHeader();
    expect(screen.getByLabelText('Dr. Hassan, General Dentist')).toBeInTheDocument();
    expect(screen.getAllByText('Dr. Hassan').length).toBeGreaterThan(0);
    expect(screen.getByText('General Dentist')).toBeInTheDocument();
  });

  it('renders all 6 top-level navigation items', () => {
    renderHeader();
    const nav = screen.getByRole('navigation', { name: /main navigation/i });
    expect(nav).toBeInTheDocument();

    const expectedLabels = ['Home', 'About', 'Services', 'Research', 'Journal', 'Contact'];
    expectedLabels.forEach((label) => {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    });
  });

  it('has the one booking button of the website, except on the page with the form', () => {
    const { unmount } = renderHeader('/services');
    expect(screen.getByRole('link', { name: 'Book Consultation' })).toHaveAttribute(
      'href',
      '/contact',
    );
    unmount();
    renderHeader('/contact');
    expect(screen.queryByText('Book Consultation')).toBeNull();
  });

  it('displays dropdown items when hovering over About', async () => {
    renderHeader();
    const aboutLink = screen.getByRole('link', { name: /^About/i });
    fireEvent.mouseEnter(aboutLink);

    expect(await screen.findByText('Meet Dr. Hassan')).toBeInTheDocument();
    expect(screen.getByText('Credentials & Training')).toBeInTheDocument();
    expect(screen.getByText('Ash Aesthetics — The Clinic')).toBeInTheDocument();
  });

  it('lists every group and treatment of the Services page', async () => {
    renderHeader();
    fireEvent.mouseEnter(screen.getByRole('link', { name: /^Services/i }));
    expect(await screen.findByText('Restorative Dentistry')).toBeInTheDocument();
    for (const name of ['Dental Implants', 'Root Canal Treatment', 'Clear Aligners', 'Extractions'])
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /smile gallery/i })).toHaveAttribute('href', '/gallery');
  });

  it('toggles mobile menu drawer on hamburger click with accordion sections', () => {
    renderHeader();
    const toggleBtn = screen.getByLabelText(/Open menu/i);
    fireEvent.click(toggleBtn);

    const mobileNav = screen.getByRole('navigation', { name: /Mobile navigation/i });
    expect(mobileNav).toBeInTheDocument();

    // Click Services accordion to expand
    const servicesAccordion = screen.getByRole('button', { name: /^Services/i });
    fireEvent.click(servicesAccordion);

    expect(screen.getByText('Explore All Services')).toBeInTheDocument();
    expect(screen.getByText('Smile gallery')).toBeInTheDocument();
  });
});
