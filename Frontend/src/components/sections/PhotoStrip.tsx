import { photoSource } from '@/content/photoSource';
import type { PhotoItem } from '@/content/pageContent';
import type { EditAttribute } from '@/lib/sanity/dashboard';

interface PhotoStripProps {
  label: string;
  photos: PhotoItem[];
  /** Photos used until the client uploads his own. */
  builtIn: string[];
  target: (item: PhotoItem) => string;
  edit: (item: PhotoItem) => EditAttribute;
}

/** Four photos below the top of a page, each leading to a part of it. */
export function PhotoStrip({ label, photos, builtIn, target, edit }: PhotoStripProps) {
  const items = photos.flatMap((item, index) => {
    const src = photoSource(item, index, builtIn);
    return src ? [{ item, src }] : [];
  });
  if (items.length === 0) return null;

  return (
    <nav aria-label={label} className="bg-night pb-12 pt-10 md:pb-16">
      <ul className="container-main grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map(({ item, src }) => (
          <li key={item._key ?? item.title}>
            <a
              href={target(item)}
              className="group block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-accent"
              {...edit(item)}
            >
              <span className="block overflow-hidden rounded">
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </span>
              <span className="mt-3 block font-body-md text-base text-cream underline decoration-gold-accent/50 underline-offset-4 group-hover:text-gold-accent">
                {item.title}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
