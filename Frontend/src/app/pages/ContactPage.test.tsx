import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContactPage from './ContactPage';

vi.mock('@/store/preloaderStore', () => ({
  usePreloaderStore: () => true,
}));

function renderContactPage() {
  return render(
    <MemoryRouter initialEntries={['/contact']}>
      <ContactPage />
    </MemoryRouter>
  );
}

describe('ContactPage', () => {
  it('renders the ContactHero with live telemetry badge and headline', () => {
    renderContactPage();
    expect(
      screen.getByText('Consultations in Peshawar')
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders the luxury booking consultation suite and form inputs', () => {
    renderContactPage();
    expect(screen.getByLabelText('Book a consultation')).toBeInTheDocument();
    expect(screen.getByLabelText(/First Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone or WhatsApp number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Preferred Date/i)).toBeInTheDocument();
  });

  it('renders procedure selection options', () => {
    renderContactPage();
    expect(screen.getByRole('radio', { name: 'Smile design and veneers' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Dental implants' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Straighter teeth' })).toBeInTheDocument();
  });

  it('lists the ways to contact the clinic without promising how fast it replies', () => {
    const { container } = renderContactPage();
    expect(screen.getByRole('heading', { name: 'Contact the clinic' })).toBeInTheDocument();
    expect(container).not.toHaveTextContent(/24.?h|\bVIP\b|immediate|surgeon blueprint/i);
    expect(screen.queryByText('Live')).toBeNull();
    expect(screen.getByRole('link', { name: /^Phone/ })).toHaveAttribute('href', expect.stringMatching(/^tel:/));
  });

  it('explains the first visit in three plain steps', () => {
    renderContactPage();
    expect(screen.getByText(/What to Expect at Your Visit/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A check-up' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A talk about your options' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A clear plan' })).toBeInTheDocument();
  });

  it('shows where the clinic is', () => {
    renderContactPage();
    const locationSection = screen.getByLabelText(/Visit the clinic/i);
    expect(locationSection).toBeInTheDocument();
    expect(locationSection).toHaveAttribute('id', 'location');
    expect(screen.getAllByText(/ASH Aesthetics, 2nd Floor, GS Tower/i).length).toBeGreaterThanOrEqual(1);
  });
});
