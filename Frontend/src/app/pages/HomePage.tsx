import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { Hero, Treatments, AuraStandard, About, Journey, CTA } from '@/components/sections';
import { PagePreloader } from '@/components/animations/PagePreloader';
import { useSiteContentReady } from '@/content/SiteContentProvider';

/**
 * Home page — main landing with all primary sections.
 */
export default function HomePage() {
  const isReady = useSiteContentReady();

  return (
    <PageWrapper>
      <PagePreloader />
      <Header />
      {/* Wait briefly for saved content, so an old photo or heading never flashes first */}
      <main className={isReady ? undefined : 'min-h-screen bg-[#0f0d0b]'} aria-busy={!isReady}>
        {isReady && (
          <>
            <Hero />
            <Treatments />
            <AuraStandard />
            <About />
            <Journey />
            <CTA />
          </>
        )}
      </main>
      <Footer hidePreFooter />
      <MobileStickyActions />
    </PageWrapper>
  );
}
