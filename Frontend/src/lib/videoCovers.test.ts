import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../../../api/video-cover';
import { scoreFrame } from '../../../studio/lib/bestFrame';

const ask = (link: string) =>
  GET(new Request(`https://site.test/api/video-cover?link=${encodeURIComponent(link)}`));
const answer = (body: BodyInit, type: string, url: string) =>
  Object.defineProperty(new Response(body, { headers: { 'Content-Type': type } }), 'url', {
    value: url,
  });

describe('cover of a linked video', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('passes on the picture of an Instagram video', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(answer('jpg', 'image/jpeg', 'https://scontent.cdninstagram.com/a.jpg'));
    vi.stubGlobal('fetch', fetchMock);
    const reply = await ask('https://www.instagram.com/reel/Abc_1-2/?igsh=x');
    expect(reply.status).toBe(200);
    expect(reply.headers.get('Content-Type')).toBe('image/jpeg');
    expect(fetchMock.mock.calls[0][0]).toBe('https://www.instagram.com/p/Abc_1-2/media/?size=l');
  });

  it('answers "not found" for a private post, which sends a sign-in page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(answer('<html>', 'text/html', 'https://www.instagram.com/login')),
    );
    expect((await ask('https://www.instagram.com/p/Abc/')).status).toBe(404);
  });

  it('never opens other addresses', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    for (const link of ['http://localhost/', 'https://evil.test/?instagram.com/p/a', '', 'x'])
      expect((await ask(link)).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('best frame of an uploaded video', () => {
  const frame = (light: (x: number, y: number) => number) =>
    Array.from({ length: 32 * 32 }, (_, i) => {
      const value = light(i % 32, Math.floor(i / 32));
      return [value, value, value, 255];
    }).flat();
  const score = (light: (x: number, y: number) => number) => scoreFrame(frame(light), 32, 32);

  it('prefers a sharp, well-lit moment', () => {
    const sharp = score((x, y) => 70 + x * 3 + (((x >> 1) + (y >> 1)) % 2 ? 30 : 0));
    const soft = score((x) => 70 + x * 3.8);
    const dark = score((x, y) => (((x >> 2) + (y >> 2)) % 2 ? 24 : 4));
    expect(sharp).toBeGreaterThan(soft);
    expect(soft).toBeGreaterThan(dark);
    // A white circle with a logo on black, as at the end of many clinic videos
    const card = score((x, y) =>
      Math.hypot(x - 16, y - 16) > 13 ? 0 : x > 12 && x < 20 && y % 3 === 0 ? 120 : 255,
    );
    const scene = score((x, y) => 60 + ((x * 7 + y * 11) % 130));
    expect(scene).toBeGreaterThan(card * 2);
    expect(score(() => 0)).toBeCloseTo(0);
    expect(score(() => 255)).toBeCloseTo(0);
  });
});
