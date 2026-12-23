import { describe, it, expect } from 'vitest';
import { readVideoLink } from './videoLinks';

describe('readVideoLink', () => {
  it.each([
    ['https://www.instagram.com/reel/Abc_12-x/?igsh=xyz', 'Instagram', 'https://www.instagram.com/reel/Abc_12-x/embed/'],
    ['https://www.instagram.com/im.hassanbds/reels/Abc12/', 'Instagram', 'https://www.instagram.com/reel/Abc12/embed/'],
    ['https://youtu.be/dQw4w9WgXcQ?si=1', 'YouTube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0'],
    ['https://www.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ', 'YouTube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0'],
    ['https://m.youtube.com/shorts/dQw4w9WgXcQ', 'YouTube', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0'],
    ['https://www.tiktok.com/@scout2015/video/6718335390845095173?lang=en', 'TikTok', 'https://www.tiktok.com/player/v1/6718335390845095173?autoplay=1'],
    ['https://www.facebook.com/reel/123456789', 'Facebook', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F123456789&show_text=false&autoplay=true'],
  ])('plays %s on the website', (link, platform, playerUrl) => {
    expect(readVideoLink(link)).toMatchObject({ platform, playerUrl });
  });

  it.each([
    ['https://vm.tiktok.com/ZMabc/', 'TikTok'],
    ['https://fb.watch/abc/', 'Facebook'],
    ['https://www.instagram.com/im.hassanbds/', 'Instagram'],
    ['https://www.linkedin.com/posts/abc', 'linkedin.com'],
    ['https://notyoutube.com/watch?v=dQw4w9WgXcQ', 'notyoutube.com'],
  ])('only links to %s', (link, platform) => {
    const video = readVideoLink(link);
    expect(video?.platform).toBe(platform);
    expect(video?.playerUrl).toBeUndefined();
  });

  it('knows tall videos and finds a cover on YouTube', () => {
    expect(readVideoLink('https://www.youtube.com/shorts/dQw4w9WgXcQ')?.isTall).toBe(true);
    expect(readVideoLink('https://youtu.be/dQw4w9WgXcQ')).toMatchObject({
      isTall: false,
      cover: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    });
  });

  it('ignores anything that is not a web address', () => {
    expect(readVideoLink('javascript:alert(1)')).toBeUndefined();
    expect(readVideoLink('hello')).toBeUndefined();
    expect(readVideoLink(undefined)).toBeUndefined();
  });
});
