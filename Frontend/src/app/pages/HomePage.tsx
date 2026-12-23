import { Fragment } from 'react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import {
  About,
  AddedSections,
  ClinicVideo,
  ConcernChooser,
  Hero,
  Journey,
  Treatments,
} from '@/components/sections';
import { PagePreloader } from '@/components/animations/PagePreloader';
import { EditHint } from '@/components/ui';
import { editHome } from '@/content/editFields';
import { useHomeContent, useSiteContentReady } from '@/content/SiteContentProvider';

/** In the order of the page. The names are used in the dashboard form of the homepage. */
const sections = [
  { name: 'concerns', title: 'Help chooser', Section: ConcernChooser },
  { name: 'services', title: 'Services', Section: Treatments },
  { name: 'video', title: 'Video', Section: ClinicVideo },
  { name: 'about', title: 'About', Section: About },
  { name: 'journey', title: 'First visit', Section: Journey },
];

/**
 * Home page — main landing with all primary sections.
 */
export default function HomePage() {
  const isReady = useSiteContentReady();
  const { hiddenSections } = useHomeContent();

  return (
    <PageWrapper>
      <PagePreloader />
      <Header />
      {/* Wait briefly for saved content, so an old photo or heading never flashes first */}
      <main className={isReady ? undefined : 'min-h-screen bg-night'} aria-busy={!isReady}>
        {isReady && (
          <>
            <Hero />
            <AddedSections page="homePage" place="top" />
            {sections.map(({ name, title, Section }) => (
              <Fragment key={name}>
                {hiddenSections.includes(name) ? (
                  <EditHint edit={editHome('hiddenSections')}>
                    &ldquo;{title}&rdquo; is hidden from visitors. Click here to show it again.
                  </EditHint>
                ) : (
                  <Section />
                )}
                <AddedSections page="homePage" place={name} />
              </Fragment>
            ))}
          </>
        )}
      </main>
      <Footer hasInvitation />
      <MobileStickyActions />
    </PageWrapper>
  );
}
