/**
 * Turns a post or reel link copied from Instagram into the address of its player.
 * Returns undefined for links that don't point at a single post, such as a profile.
 */
export function instagramEmbedUrl(link: string): string | undefined {
  const match = link.match(/instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/i);
  if (!match) return undefined;
  const kind = match[1].toLowerCase() === 'reels' ? 'reel' : match[1].toLowerCase();
  return `https://www.instagram.com/${kind}/${match[2]}/embed/`;
}
