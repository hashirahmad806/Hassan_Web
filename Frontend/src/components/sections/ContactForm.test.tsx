import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ContactForm } from './ContactForm';

const open = vi.fn();
beforeEach(() => {
  open.mockReset().mockReturnValue({});
  vi.stubGlobal('open', open);
});
afterEach(() => vi.unstubAllGlobals());

const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const send = () => fireEvent.click(screen.getByRole('button', { name: /Continue on WhatsApp/ }));

function fillIn() {
  render(
    <MemoryRouter>
      <ContactForm />
    </MemoryRouter>,
  );
  type(/First Name/, 'Sana');
  type(/Last Name/, 'Khan');
  type(/Phone/, '0300 1234567');
  type(/Preferred Date/, '2030-03-05');
  type(/Aspirations/, 'Pain & swelling, upper left');
}

it('opens WhatsApp with the details written, and does not say the clinic has them yet', async () => {
  fillIn();
  send();

  expect(await screen.findByRole('heading', { name: /press send in WhatsApp/i })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveFocus();
  expect(screen.queryByText(/received|thank you/i)).not.toBeInTheDocument();

  const url = new URL(open.mock.calls[0][0]);
  expect(url.origin + url.pathname).toBe('https://wa.me/923349295638');
  expect(url.searchParams.get('text')).toBe(
    [
      'Hello Dr. Hassan, I would like to book a consultation.',
      '',
      'Name: Sana Khan',
      'Phone: 0300 1234567',
      'Treatment: Cosmetic Dentistry',
      'Preferred date: 5 March 2030',
      'Message: Pain & swelling, upper left',
    ].join('\n'),
  );
});

it('still offers WhatsApp when the browser blocked the new window, and keeps the details', async () => {
  open.mockReturnValue(null);
  fillIn();
  send();

  expect(await screen.findByRole('link', { name: 'Open WhatsApp' })).toHaveAttribute(
    'href',
    expect.stringContaining('Sana%20Khan'),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Change my details' }));
  expect(screen.getByLabelText(/First Name/)).toHaveValue('Sana');
});

it('does not open WhatsApp while something is missing', async () => {
  fillIn();
  type(/Phone/, '');
  type(/Email/, 'not-an-email');
  send();

  expect(await screen.findByText('Valid phone number is required')).toBeInTheDocument();
  expect(screen.getByText('Check this email address, or leave it empty')).toBeInTheDocument();
  expect(open).not.toHaveBeenCalled();
});
