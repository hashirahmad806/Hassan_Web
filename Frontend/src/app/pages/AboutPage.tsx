import { Link } from 'react-router-dom';
import { Skeleton } from 'boneyard-js/react';
import { ArrowRight, ArrowUpRight, BookOpen, GraduationCap } from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { AddedSections, LocationSection } from '@/components/sections';
import { PageHero } from '@/components/sections/PageHero';
import { buttonVariants, EditHint, SectionHeading } from '@/components/ui';
import { editPage, itemPath } from '@/content/editFields';
import { builtInPapers } from '@/content/scholarlyContent';
import { usePage } from '@/content/SiteContentProvider';
import { useResearch } from '@/hooks/useResearch';
import { isWebAddress } from '@/lib/research';
import { urlForImage } from '@/lib/sanity/image';

import doctorPhoto from '@/assets/images/real/dr_hassan_founder_real.jpg';
import talkingPhoto from '@/assets/images/real/dr_hassan_talking.webp';

const edit = editPage('aboutPage');

/**
 * Who Dr. Hassan is, how he works, his career and his research.
 */
export default function AboutPage() {
  const content = usePage('aboutPage');
  const { photo, distinctions, journey, education, memberships, philosophyPhoto } = content;
  const credentials = [
    {
      list: 'education',
      headingField: 'educationHeading',
      items: education,
      Icon: GraduationCap,
      hint: 'Your degrees and training appear here. Click to add the first one.',
    },
    {
      list: 'memberships',
      headingField: 'membershipsHeading',
      items: memberships,
      Icon: BookOpen,
      hint: 'Your memberships appear here. Click to add the first one.',
    },
  ] as const;
  const research = useResearch();
  const papers = (research?.papers ?? builtInPapers).slice(0, 3);

  return (
    <Skeleton name="about" loading={false}>
      <PageWrapper>
        <Header />
        <main>
          <div id="meet-dr-hassan">
            <PageHero
              label={{ text: content.label, edit: edit('label') }}
              heading={{ text: content.heading, edit: edit('heading') }}
              text={{ text: content.paragraph1, edit: edit('paragraph1') }}
              portrait={{
                src: photo
                  ? urlForImage(photo).width(1100).height(1100).fit('crop').url()
                  : doctorPhoto,
                alt: photo?.alt || 'Dr. Hassan in his clinic',
                edit: edit('photo'),
              }}
            >
              <p
                className="mt-4 max-w-xl font-body-md text-[17px] leading-relaxed text-cream/90 md:text-lg"
                {...edit('paragraph2')}
              >
                {content.paragraph2}
              </p>
              <div className="mt-8 flex flex-col gap-3 md:flex-row">
                <Link to="/contact" className={buttonVariants({ variant: 'gold' })}>
                  Book Consultation
                </Link>
                <a href="#research" className={buttonVariants({ variant: 'outlineDark' })}>
                  See his research
                </a>
              </div>
            </PageHero>
          </div>
          <AddedSections page="aboutPage" place="top" />

          <section className="bg-surface py-16 md:py-24">
            <div className="container-main grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <img
                src={
                  philosophyPhoto
                    ? urlForImage(philosophyPhoto).width(1000).height(840).fit('crop').url()
                    : talkingPhoto
                }
                alt={
                  philosophyPhoto ? (philosophyPhoto.alt ?? '') : 'Dr. Hassan talking in the clinic'
                }
                loading="lazy"
                className="aspect-[6/5] w-full rounded-2xl object-cover lg:col-span-6"
                {...edit('philosophyPhoto')}
              />
              <div className="lg:col-span-6">
                <SectionHeading
                  label={content.philosophyLabel}
                  heading={content.philosophyHeading}
                  description={content.philosophyParagraph1}
                  labelEdit={edit('philosophyLabel')}
                  headingEdit={edit('philosophyHeading')}
                  descriptionEdit={edit('philosophyParagraph1')}
                />
                <p
                  className="mt-4 max-w-2xl font-body-md text-[17px] leading-relaxed text-on-surface-variant"
                  {...edit('philosophyParagraph2')}
                >
                  {content.philosophyParagraph2}
                </p>
              </div>
            </div>
          </section>

          {/* Distinctions Section */}
          {distinctions.length > 0 && (
            <section className="container-main py-16 md:py-24">
              <SectionHeading
                heading={content.distinctionsHeading}
                headingEdit={edit('distinctionsHeading')}
              />
              <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                {distinctions.map((item, index) => (
                  <div key={item._key ?? index} className="border-t-2 border-gold-accent pt-5">
                    <h3
                      className="font-headline-md text-2xl text-charcoal-text"
                      {...edit(itemPath('distinctions', item, 'title'))}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-3 font-body-md text-base leading-relaxed text-on-surface-variant"
                      {...edit(itemPath('distinctions', item, 'description'))}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {distinctions.length === 0 && (
            <EditHint edit={edit('distinctions')}>
              Your distinctions appear here. Click to add the first one.
            </EditHint>
          )}

          {/* Journey Section */}
          {journey.length > 0 && (
            <section className="bg-surface-container-low py-16 md:py-24">
              <div className="container-main">
                <SectionHeading
                  align="center"
                  className="mb-16"
                  heading={content.journeyHeading}
                  description={content.journeyText}
                  headingEdit={edit('journeyHeading')}
                  descriptionEdit={edit('journeyText')}
                />
                <div className="relative mx-auto max-w-4xl">
                  <div className="absolute left-1/2 hidden h-full w-[2px] -translate-x-1/2 bg-gradient-to-b from-gold-accent/20 via-gold-accent to-gold-accent/20 md:block" />
                  <div className="space-y-12">
                    {journey.map((event, index) => {
                      const isLeft = index % 2 === 0;
                      return (
                        <div
                          key={event._key ?? index}
                          className={`relative w-full text-center md:w-1/2 ${
                            isLeft ? 'md:pr-12 md:text-right' : 'md:ml-auto md:pl-12 md:text-left'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute top-2 hidden h-4 w-4 rounded-full border-4 border-surface-container-low bg-gold-accent md:block ${
                              isLeft ? '-right-2' : '-left-2'
                            }`}
                          />
                          <p
                            className="font-display-lg text-2xl font-semibold text-gold-deep"
                            {...edit(itemPath('journey', event, 'year'))}
                          >
                            {event.year}
                          </p>
                          <h3
                            className="mt-1 font-headline-md text-lg text-on-surface"
                            {...edit(itemPath('journey', event, 'title'))}
                          >
                            {event.title}
                          </h3>
                          <p
                            className="mt-2 font-body-md text-base text-on-surface-variant"
                            {...edit(itemPath('journey', event, 'description'))}
                          >
                            {event.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {journey.length === 0 && (
            <EditHint edit={edit('journey')}>
              The story of your career appears here. Click to add the first year.
            </EditHint>
          )}

          {/* Credentials Section */}
          <div id="credentials" className="container-main">
            {education.length + memberships.length > 0 && (
              <div className="grid gap-12 py-16 md:grid-cols-2 md:py-24">
                {credentials.map(
                  ({ list, items, headingField, Icon }) =>
                    items.length > 0 && (
                      <div key={list} className="border-t-2 border-gold-accent pt-6">
                        <h2 className="mb-6 flex items-center gap-3 font-headline-lg text-[28px] text-charcoal-text">
                          <Icon className="text-gold-deep" size={28} aria-hidden="true" />
                          <span {...edit(headingField)}>{content[headingField]}</span>
                        </h2>
                        <ul className="space-y-6">
                          {items.map((item, index) => (
                            <li key={item._key ?? index} className="flex items-start gap-4">
                              <div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold-accent" />
                              <div>
                                <h3
                                  className="font-headline-md text-base font-medium text-on-surface"
                                  {...edit(itemPath(list, item, 'title'))}
                                >
                                  {item.title}
                                </h3>
                                <p
                                  className="mt-1 font-body-md text-base text-on-surface-variant"
                                  {...edit(itemPath(list, item, 'description'))}
                                >
                                  {item.description}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ),
                )}
              </div>
            )}
            {credentials.map(
              ({ list, items, hint }) =>
                items.length === 0 && (
                  <EditHint key={list} edit={edit(list)}>
                    {hint}
                  </EditHint>
                ),
            )}
          </div>

          <AddedSections page="aboutPage" place="middle" />

          <section id="research" className="bg-sand py-16 md:py-24">
            <div className="container-main grid gap-10 lg:grid-cols-3 lg:gap-16">
              <div>
                <SectionHeading
                  heading={content.researchHeading}
                  description={content.researchText}
                  headingEdit={edit('researchHeading')}
                  descriptionEdit={edit('researchText')}
                />
                <Link to="/research" className={buttonVariants({ className: 'mt-8' })}>
                  See all research
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
              <ul className="divide-y divide-gold-deep/25 border-y border-gold-deep/25 lg:col-span-2">
                {papers.map((paper) => (
                  <li
                    key={paper._id ?? paper.title}
                    className="grid gap-2 py-7 md:grid-cols-[6rem_1fr] md:gap-6"
                  >
                    <p className="font-headline-md text-2xl text-gold-deep">{paper.year}</p>
                    <div className="font-body-md text-base text-on-surface-variant">
                      <h3 className="font-headline-md text-xl leading-snug text-charcoal-text md:text-2xl">
                        {paper.title}
                      </h3>
                      {paper.journal && <p className="mt-2 italic">{paper.journal}</p>}
                      {isWebAddress(paper.link) && (
                        <a
                          href={paper.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Read the paper: ${paper.title}`}
                          className={buttonVariants({
                            variant: 'link',
                            size: 'text',
                            className: 'mt-2',
                          })}
                        >
                          Read the paper
                          <ArrowUpRight size={18} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Address, opening hours and phone */}
          <LocationSection id="clinic" />
          <AddedSections page="aboutPage" place="bottom" />
        </main>
        <Footer />
        <MobileStickyActions />
      </PageWrapper>
    </Skeleton>
  );
}
