import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { Skeleton } from 'boneyard-js/react';
import { GalleryGrid, GalleryHero } from '@/components/sections';

/** Treatment cases, clinic videos and patient reviews. */
export default function GalleryPage() {
  return (
    <Skeleton name="gallery" loading={false}>
      <PageWrapper>
        <Header />
        <main>
          <GalleryHero />
          <GalleryGrid />
        </main>
        <Footer hidePreFooter />
        <MobileStickyActions />
      </PageWrapper>
    </Skeleton>
  );
}
