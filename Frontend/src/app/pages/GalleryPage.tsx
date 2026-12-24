import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { Skeleton } from 'boneyard-js/react';
import { AddedSections } from '@/components/sections';
import { GalleryGrid } from '@/components/sections/GalleryGrid';
import { GalleryHero } from '@/components/sections/GalleryHero';

/** Treatment cases, clinic videos and patient reviews. */
export default function GalleryPage() {
  return (
    <Skeleton name="gallery" loading={false}>
      <PageWrapper>
        <Header />
        <main>
          <GalleryHero />
          <AddedSections page="galleryPage" place="top" />
          <GalleryGrid />
          <AddedSections page="galleryPage" place="bottom" />
        </main>
        <Footer />
        <MobileStickyActions />
      </PageWrapper>
    </Skeleton>
  );
}
