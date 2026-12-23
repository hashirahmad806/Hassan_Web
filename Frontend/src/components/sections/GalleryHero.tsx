import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui';
import { editPage } from '@/content/editFields';
import { usePage } from '@/content/SiteContentProvider';
import video from '@/assets/videos/gallery_top.mp4';
import photo from '@/assets/videos/gallery_top.webp';
import { HeroStats } from './HeroStats';
import { PageHero } from './PageHero';

const edit = editPage('galleryPage');

export function GalleryHero() {
  const content = usePage('galleryPage');

  return (
    <PageHero
      label={{ text: content.heroLabel, edit: edit('heroLabel') }}
      heading={{ text: content.heroHeading, edit: edit('heroHeading') }}
      accent={{ text: content.heroHeadingAccent, edit: edit('heroHeadingAccent') }}
      text={{ text: content.heroText, edit: edit('heroText') }}
      media={{ video, photo }}
    >
      <div className="mt-8 flex flex-col gap-3 md:flex-row md:flex-wrap">
        <Link to="/contact" className={buttonVariants({ variant: 'gold' })}>
          Book Consultation
        </Link>
        <a href="#clinical-experiences" className={buttonVariants({ variant: 'outlineDark' })}>
          Watch the videos
        </a>
      </div>
      <HeroStats stats={content.heroStats} edit={(path) => edit(path as 'heroStats')} />
    </PageHero>
  );
}
