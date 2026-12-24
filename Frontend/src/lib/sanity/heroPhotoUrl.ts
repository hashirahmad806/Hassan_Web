interface Photo {
  asset?: { _ref: string };
  crop?: { top: number; bottom: number; left: number; right: number } | null;
  hotspot?: { x: number; y: number } | null;
}

/**
 * Address of the doctor's photo at the top of the homepage, keeping the crop and the focus point
 * chosen in the dashboard. vite/pageMetaPlugin.ts copies this function into the page, so the photo
 * can start downloading before the website's code has arrived. It must therefore not use anything
 * from outside itself.
 */
export function heroPhotoUrl(folder: string, photo: Photo | null | undefined): string {
  const file = /^image-(\w+)-(\d+)x(\d+)-(\w+)$/.exec(
    (photo && photo.asset && photo.asset._ref) || '',
  );
  if (!photo || !file) return '';
  const width = Number(file[2]);
  const height = Number(file[3]);
  const crop = photo.crop || { top: 0, bottom: 0, left: 0, right: 0 };
  const across = 1 - crop.left - crop.right;
  const down = 1 - crop.top - crop.bottom;
  const inside = (part: number) => Math.min(1, Math.max(0, part)).toFixed(3);
  let options = 'w=1100&h=1200&fit=crop&auto=format';
  if (photo.crop)
    options += `&rect=${[crop.left * width, crop.top * height, across * width, down * height].map(Math.round).join(',')}`;
  if (photo.hotspot)
    options += `&crop=focalpoint&fp-x=${inside((photo.hotspot.x - crop.left) / across)}&fp-y=${inside((photo.hotspot.y - crop.top) / down)}`;
  return `${folder}/${file[1]}-${file[2]}x${file[3]}.${file[4]}?${options}`;
}
