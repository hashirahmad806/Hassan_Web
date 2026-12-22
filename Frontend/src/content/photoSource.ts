import { urlForImage } from '@/lib/sanity/image';
import type { PhotoItem } from './pageContent';

/**
 * Address of a small photo: the client's own, or the built-in one it started with. Saved items are
 * recognised by their key (heroPhotos1, heroPhotos2…), so they can be renamed and moved.
 * Undefined for an added item that has no photo yet.
 */
export function photoSource(item: PhotoItem, index: number, builtIn: string[]): string | undefined {
  if (item.photo?.asset) return urlForImage(item.photo).width(500).height(600).fit('crop').url();
  if (!item._key) return builtIn[index];
  const position = item._key.match(/^heroPhotos(\d+)$/)?.[1];
  return position && builtIn[Number(position) - 1];
}
