import { urlForImage } from '@/lib/sanity/image';
import type { PhotoItem } from './pageContent';

/**
 * Address of a photo in a list: the client's own, or the built-in one it started with. Saved items
 * are recognised by their key (heroPhotos1, services2…), so they can be renamed and moved.
 * Undefined for an added item that has no photo yet.
 */
export function photoSource(
  item: Pick<PhotoItem, '_key' | 'photo'>,
  index: number,
  builtIn: string[],
  [width, height] = [500, 600],
): string | undefined {
  if (item.photo?.asset)
    return urlForImage(item.photo).width(width).height(height).fit('crop').url();
  if (!item._key) return builtIn[index];
  const position = item._key.match(/^(?:heroPhotos|services)(\d+)$/)?.[1];
  return position && builtIn[Number(position) - 1];
}
