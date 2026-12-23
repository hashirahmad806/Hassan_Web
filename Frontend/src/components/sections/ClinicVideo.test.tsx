import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as services from '@/lib/sanity/services';
import { ClinicVideo } from './ClinicVideo';

const show = async (reels: object[]) => {
  vi.spyOn(services, 'fetchSanityReels').mockResolvedValue({ data: reels } as never);
  render(
    <MemoryRouter>
      <ClinicVideo />
    </MemoryRouter>,
  );
  await act(async () => {});
};

describe('ClinicVideo', () => {
  afterEach(() => vi.restoreAllMocks());

  it('loads the video only after it is pressed, and closes again', async () => {
    await show([]);
    expect(document.querySelector('video')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /play video/i }));
    expect(screen.getByRole('dialog').querySelector('video')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close video' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it("shows the doctor's own first video that can play here", async () => {
    await show([
      { _id: 'a', title: 'Whitening day', videoUrl: 'https://cdn.sanity.io/files/a.mp4' },
      { _id: 'b', title: 'Second', videoUrl: 'https://cdn.sanity.io/files/b.mp4' },
    ]);
    fireEvent.click(screen.getByRole('button', { name: /whitening day/i }));
    expect(screen.getByRole('dialog', { name: 'Whitening day' })).toBeInTheDocument();
  });
});
