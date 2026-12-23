import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { builtInPages } from '@/content/pageContent';
import { Journey } from './Journey';

describe('Journey', () => {
  it('shows the same visit steps as the Contact page', () => {
    render(<Journey />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Your first visit');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    for (const step of builtInPages.contactPage.visitSteps) {
      expect(screen.getByRole('heading', { name: step.title })).toBeInTheDocument();
      expect(screen.getByText(step.description)).toBeInTheDocument();
    }
  });
});
