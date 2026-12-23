export interface VideoLink {
  /** Name shown to visitors, such as "YouTube". For other websites, their address. */
  platform: string;
  url: string;
  /** Address of the platform's own player. Missing when the video can only be opened there. */
  playerUrl?: string;
  /** Filmed upright, like a reel. */
  isTall: boolean;
  cover?: string;
}

/** The website's own server finds the cover, see api/video-cover.ts. */
const findCover = (url: string) => `/api/video-cover?link=${encodeURIComponent(url)}`;

/** Works out how to show a video from the link the doctor pasted. */
export function readVideoLink(link: string | undefined): VideoLink | undefined {
  let address: URL;
  try {
    address = new URL(link ?? '');
  } catch {
    return undefined;
  }
  if (!/^https?:$/.test(address.protocol)) return undefined;

  const url = address.href;
  const path = address.pathname;
  const site = address.hostname.replace(/^(www|m|web)\./, '');
  const isOn = (domain: string) => site === domain || site.endsWith(`.${domain}`);

  if (isOn('instagram.com')) {
    const post = path.match(/^\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/i);
    const kind = post?.[1].toLowerCase() === 'reels' ? 'reel' : post?.[1].toLowerCase();
    return {
      platform: 'Instagram',
      url,
      isTall: true,
      playerUrl: post ? `https://www.instagram.com/${kind}/${post[2]}/embed/` : undefined,
      cover: post ? findCover(`https://www.instagram.com/p/${post[2]}/`) : undefined,
    };
  }

  if (isOn('youtube.com') || isOn('youtu.be')) {
    const id = isOn('youtu.be')
      ? path.slice(1)
      : (address.searchParams.get('v') ?? path.match(/^\/(?:shorts|live|embed)\/([\w-]+)/)?.[1]);
    const isVideo = /^[\w-]{11}$/.test(id ?? '');
    return {
      platform: 'YouTube',
      url,
      isTall: path.startsWith('/shorts/'),
      playerUrl: isVideo
        ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
        : undefined,
      cover: isVideo ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined,
    };
  }

  if (isOn('tiktok.com')) {
    const id = path.match(/\/video\/(\d+)/)?.[1];
    return {
      platform: 'TikTok',
      url,
      isTall: true,
      playerUrl: id ? `https://www.tiktok.com/player/v1/${id}?autoplay=1` : undefined,
      cover: id ? findCover(url) : undefined,
    };
  }

  if (isOn('facebook.com') || isOn('fb.watch')) {
    const isReel = /^\/reel\/\d+/.test(path);
    const isVideo = isReel || /\/videos\/(?:[^/]+\/)?\d+/.test(path) || /^\/watch\/?$/.test(path);
    return {
      platform: 'Facebook',
      url,
      isTall: isReel,
      playerUrl: isVideo
        ? `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true`
        : undefined,
    };
  }

  return { platform: site, url, isTall: false };
}
