import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContactPage from './ContactPage';

beforeAll(() => {
  global.IntersectionObserver = class IntersectionObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    constructor(_callback: any, _options?: any) {}
  } as any;
});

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
      screen.getByText(/DIRECT ADMISSION • PRIVATE SURGICAL CONSULTATIONS/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders the luxury booking consultation suite and form inputs', () => {
    renderContactPage();
    expect(screen.getByLabelText(/Private Consultation Booking Form/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/First Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Preferred Date/i)).toBeInTheDocument();
  });

  it('renders procedure selection options', () => {
    renderContactPage();
    expect(screen.getByText('Smile Design & Veneers')).toBeInTheDocument();
    expect(screen.getAllByText('Dental Implants').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Clear Aligners / Invisalign')).toBeInTheDocument();
  });

  it('lists the ways to contact the clinic without promising how fast it replies', () => {
    const { container } = renderContactPage();
    expect(screen.getByRole('heading', { name: 'Contact the clinic' })).toBeInTheDocument();
    expect(container).not.toHaveTextContent(/24.?h|\bVIP\b|immediate|surgeon blueprint/i);
    expect(screen.queryByText('Live')).toBeNull();
    expect(screen.getAllByText(/WhatsApp Concierge/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Surgery Reception Call/i)).toBeInTheDocument();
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
