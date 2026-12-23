import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import ServicesPage from './ServicesPage';

it('hides the dark section from visitors until it has something in it', () => {
  render(
    <MemoryRouter>
      <ServicesPage />
    </MemoryRouter>,
  );
  expect(screen.getByRole('heading', { name: 'Keeping your natural teeth' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'What we care about' })).toBeNull();
  expect(screen.queryByText(/Click here to add/)).toBeNull();
});
