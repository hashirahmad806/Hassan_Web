import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../../api/journal';

const template =
  '<head><!-- head --><title>Page not found</title><meta name="robots" content="noindex" /><!-- /head --></head>' +
  '<body><div id="root"></div><!-- text -->old<!-- /text --></body>';
const article = {
  title: 'Is it "safe"? <b>Yes</b> $&',
  slug: 'is-it-safe',
  excerpt: 'A short answer.',
  publishedAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-02T10:00:00Z',
  body: [
    { _type: 'block', style: 'h2', children: [{ text: 'First, ' }, { text: 'the facts' }] },
    { _type: 'block', style: 'normal', children: [{ text: 'It costs $& <script>' }] },
    { _type: 'image' },
  ],
};

const answer = (result: unknown, status = 200) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: URL | string) =>
      String(url).endsWith('/404.html')
        ? new Response(template, { status: 404 })
        : new Response(JSON.stringify({ result }), { status }),
    ),
  );
const open = async (address: string) => {
  const reply = await GET(new Request(`https://www.hassanbds.info${address}`));
  return { reply, text: await reply.text() };
};

afterEach(() => vi.unstubAllGlobals());

describe('what Google receives for the journal', () => {
  it('gives an article its own title, address and text', async () => {
    answer(article);
    const { reply, text } = await open('/api/journal?slug=is-it-safe');
    expect(reply.status).toBe(200);
    expect(text).toContain('href="https://www.hassanbds.info/journal/is-it-safe"');
    expect(text).toContain(
      '<title>Is it &quot;safe&quot;? &lt;b&gt;Yes&lt;/b&gt; $&amp; | Dr. Hassan</title>',
    );
    expect(text).toContain('<h2>First, the facts</h2><p>It costs $&amp; &lt;script&gt;</p>');
    expect(text).not.toContain('noindex');
    expect(text).toContain('<div id="root"></div>');
  });

  it('says "not found" for an article that is not published, but still opens the website', async () => {
    answer(null);
    const { reply, text } = await open('/api/journal?slug=nothing');
    expect(reply.status).toBe(404);
    expect(text).toContain('noindex');
    expect(text).toContain('<div id="root"></div>');
  });

  it('never tells Google an article is gone when Sanity does not answer', async () => {
    answer(null, 500);
    const { reply, text } = await open('/api/journal?slug=is-it-safe');
    expect(reply.status).toBe(503);
    expect(reply.headers.get('cache-control')).toBe('no-store');
    expect(text).not.toContain('noindex');
  });

  it('lists the published articles', async () => {
    answer([article]);
    const { reply, text } = await open('/api/journal');
    expect(reply.headers.get('content-type')).toBe('application/xml');
    expect(text).toContain(
      '<loc>https://www.hassanbds.info/journal/is-it-safe</loc><lastmod>2026-12-02T10:00:00Z</lastmod>',
    );
  });
});
