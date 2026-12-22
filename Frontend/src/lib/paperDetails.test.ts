import { describe, expect, it, vi } from 'vitest';
import { findDoi, loadPaperDetails } from '../../../studio/lib/paperDetails';

describe('finding a paper from its link', () => {
  it.each([
    ['https://doi.org/10.61919/fzqyk590', '10.61919/fzqyk590'],
    ['doi: 10.1016/j.identj.2025.109286.', '10.1016/j.identj.2025.109286'],
    ['https://onlinelibrary.wiley.com/doi/full/10.1111/jerd.13289?x=1', '10.1111/jerd.13289'],
    ['https://doi.org/10.1016/S0140-6736(20)30183-5', '10.1016/S0140-6736(20)30183-5'],
    ['https://doi.org/10.1002%2Fabc.1', '10.1002/abc.1'],
    ['https://www.linkedin.com/posts/123', null],
    ['https://example.com/100%', null],
  ])('%s', (text, doi) => expect(findDoi(text)).toBe(doi));

  const reply = (message: object) =>
    vi.fn(async (url: string) =>
      url.includes('/transform/')
        ? new Response('Hassan, M. (2026). A paper.\n')
        : new Response(JSON.stringify({ message })),
    ) as unknown as typeof fetch;

  it('tidies what the registry returns', async () => {
    const details = await loadPaperDetails(
      '10.1/a',
      reply({
        title: ['Teeth &amp; <i>gums</i>\n   in Pakistan'],
        author: [
          { given: 'Muhammad', family: 'Hassan' },
          { family: 'Dr. Zoyia Ahsan' },
          { name: 'Smile Group' },
        ],
        'container-title': ['Dental Journal'],
        published: { 'date-parts': [[2026, 6]] },
        abstract:
          '<jats:title>Abstract</jats:title><jats:p>We asked.</jats:p><jats:p>They said.</jats:p>',
      }),
    );
    expect(details).toEqual({
      title: 'Teeth & gums in Pakistan',
      authors: ['Muhammad Hassan', 'Dr. Zoyia Ahsan', 'Smile Group'],
      journal: 'Dental Journal',
      year: 2026,
      abstract: 'We asked. They said.',
      citation: 'Hassan, M. (2026). A paper.',
    });
  });

  it('leaves out what the registry does not have', async () => {
    expect(await loadPaperDetails('10.1/a', reply({ title: ['Only a title'] }))).toEqual({
      title: 'Only a title',
      citation: 'Hassan, M. (2026). A paper.',
    });
  });

  it('reports a paper that is not registered', async () => {
    const missing = (async () => new Response('', { status: 404 })) as unknown as typeof fetch;
    expect(await loadPaperDetails('10.1/a', missing)).toBeNull();
  });

  it('fails when the registry cannot be reached', async () => {
    const down = (async () => new Response('', { status: 503 })) as unknown as typeof fetch;
    await expect(loadPaperDetails('10.1/a', down)).rejects.toThrow();
  });
});
