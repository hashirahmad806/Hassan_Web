import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Skeleton } from 'boneyard-js/react';
import { Award, BookOpen, GraduationCap, ArrowRight } from 'lucide-react';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { LocationSection } from '@/components/sections';
import { EditHint } from '@/components/ui';
import { editPage, itemPath } from '@/content/editFields';
import { usePage } from '@/content/SiteContentProvider';
import { urlForImage } from '@/lib/sanity/image';

import drHassanFounderImg from '@/assets/images/real/dr_hassan_founder_real.jpg';
import philosophyOrchidImg from '@/assets/images/real/philosophy_orchid.jpg';

gsap.registerPlugin(ScrollTrigger);

const edit = editPage('aboutPage');

/**
 * Full About Page — Dr. Hassan Expert Profile & Achievements.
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
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const sections = gsap.utils.toArray('.animate-section') as HTMLElement[];

      sections.forEach((section) => {
        gsap.fromTo(
          section,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });

      const staggers = gsap.utils.toArray('.animate-stagger-container') as HTMLElement[];
      staggers.forEach((container) => {
        const items = container.querySelectorAll('.animate-stagger-item');
        gsap.fromTo(
          items,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: container,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    },
    { scope: containerRef },
  );

  return (
    <Skeleton name="about" loading={false}>
      <PageWrapper>
        <Header />
        <main className="w-full pt-24" ref={containerRef}>
          {/* Hero Section */}
          <section id="meet-dr-hassan" className="container-main py-16 md:py-24 animate-section">
            <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-12">
              <div className="z-10 md:col-span-5">
                <span
                  className="mb-4 inline-block font-label-caps text-xs uppercase tracking-[0.2em] text-gold-accent"
                  {...edit('label')}
                >
                  {content.label}
                </span>
                <h1
                  className="mb-6 font-display-lg text-headline-lg-mobile text-primary md:text-display-lg"
                  {...edit('heading')}
                >
                  {content.heading}
                </h1>
                <p
                  className="mb-6 font-body-lg text-body-lg text-on-surface-variant"
                  {...edit('paragraph1')}
                >
                  {content.paragraph1}
                </p>
                <p
                  className="font-body-md text-body-md text-on-surface-variant"
                  {...edit('paragraph2')}
                >
                  {content.paragraph2}
                </p>
              </div>
              <div
                className="relative h-[450px] overflow-hidden rounded-2xl border border-outline-variant/30 shadow-xl md:col-span-7 md:h-[600px]"
                {...edit('photo')}
              >
                <img
                  src={
                    photo
                      ? urlForImage(photo).width(1100).height(900).fit('crop').url()
                      : drHassanFounderImg
                  }
                  alt={photo?.alt || 'Dr. Hassan in his clinic'}
                  className="h-full w-full object-cover object-center transition-transform duration-1000 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>
            </div>
          </section>

          {/* Distinctions Section */}
          {distinctions.length > 0 && (
            <section className="container-main py-16 md:py-24 animate-section">
              <div className="mb-16 text-center">
                <h2
                  className="mb-4 font-headline-lg text-headline-lg-mobile tracking-tight text-primary md:text-headline-lg"
                  {...edit('distinctionsHeading')}
                >
                  {content.distinctionsHeading}
                </h2>
                <div className="mx-auto h-[2px] w-16 bg-gold-accent" />
              </div>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 animate-stagger-container">
                {distinctions.map((item, index) => (
                  <div
                    key={item._key ?? index}
                    className="animate-stagger-item rounded-xl border border-outline-variant/30 bg-surface-container-low p-8 text-center shadow-sm"
                  >
                    <div className="mb-4 flex justify-center text-gold-accent">
                      <Award size={36} aria-hidden="true" />
                    </div>
                    <h3
                      className="mb-2 font-headline-md text-lg font-semibold text-on-surface"
                      {...edit(itemPath('distinctions', item, 'title'))}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="font-body-md text-sm text-on-surface-variant"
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
            <section className="bg-surface-container-low py-16 md:py-24 animate-section">
              <div className="container-main">
                <div className="mb-16 text-center">
                  <h2
                    className="mb-4 font-headline-lg text-headline-lg-mobile tracking-tight text-primary md:text-headline-lg"
                    {...edit('journeyHeading')}
                  >
                    {content.journeyHeading}
                  </h2>
                  <p
                    className="mx-auto max-w-2xl font-body-md text-on-surface-variant"
                    {...edit('journeyText')}
                  >
                    {content.journeyText}
                  </p>
                </div>
                <div className="relative mx-auto max-w-4xl">
                  <div className="absolute left-1/2 hidden h-full w-[2px] -translate-x-1/2 bg-gradient-to-b from-gold-accent/20 via-gold-accent to-gold-accent/20 md:block" />
                  <div className="space-y-12 animate-stagger-container">
                    {journey.map((event, index) => {
                      const isLeft = index % 2 === 0;
                      return (
                        <div
                          key={event._key ?? index}
                          className={`animate-stagger-item relative w-full text-center md:w-1/2 ${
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
                            className="font-display-lg text-2xl font-semibold text-gold-accent"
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
                            className="mt-2 font-body-md text-sm text-on-surface-variant"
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
          <section id="credentials" className="container-main py-16 md:py-24 animate-section">
            {education.length + memberships.length > 0 && (
              <div className="grid grid-cols-1 gap-12 md:grid-cols-2 animate-stagger-container">
                {credentials.map(
                  ({ list, items, headingField, Icon }) =>
                    items.length > 0 && (
                      <div
                        key={list}
                        className="animate-stagger-item rounded-2xl border border-outline-variant/30 bg-surface-container-highest p-8 md:p-12"
                      >
                        <h3 className="mb-6 flex items-center gap-3 font-display-lg text-2xl text-primary">
                          <Icon className="text-gold-accent" size={28} aria-hidden="true" />
                          <span {...edit(headingField)}>{content[headingField]}</span>
                        </h3>
                        <ul className="space-y-6">
                          {items.map((item, index) => (
                            <li key={item._key ?? index} className="flex items-start gap-4">
                              <div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold-accent" />
                              <div>
                                <h4
                                  className="font-headline-md text-base font-medium text-on-surface"
                                  {...edit(itemPath(list, item, 'title'))}
                                >
                                  {item.title}
                                </h4>
                                <p
                                  className="mt-1 font-body-md text-sm text-on-surface-variant"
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

            {/* Academic & Research Spotlight Callout */}
            <div className="mt-8 rounded-2xl border border-gold-accent/40 bg-gradient-to-r from-surface-container to-surface-container-highest p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
              <div className="space-y-1 text-center md:text-left">
                <span className="inline-flex items-center gap-1.5 font-label-caps text-xs uppercase tracking-[0.15em] text-gold-accent">
                  <Award size={14} /> Research
                </span>
                <h4
                  className="font-display-lg text-xl md:text-2xl text-primary"
                  {...edit('researchHeading')}
                >
                  {content.researchHeading}
                </h4>
                <p
                  className="font-body-md text-sm text-on-surface-variant max-w-xl"
                  {...edit('researchText')}
                >
                  {content.researchText}
                </p>
              </div>
              <Link
                to="/research"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-3 font-button text-sm text-on-primary transition-all duration-300 hover:bg-gold-accent hover:text-on-surface"
              >
                <span>View Research &amp; Papers</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>

          {/* Philosophy Section */}
          <section className="bg-inverse-surface py-16 text-inverse-on-surface md:py-24 animate-section">
            <div className="container-main grid grid-cols-1 items-center gap-16 md:grid-cols-2">
              <div className="space-y-6">
                <span
                  className="inline-block rounded-full border border-gold-accent/50 px-4 py-1 font-label-caps text-xs uppercase tracking-widest text-gold-accent"
                  {...edit('philosophyLabel')}
                >
                  {content.philosophyLabel}
                </span>
                <h2
                  className="font-display-lg text-headline-lg-mobile tracking-tight text-on-primary md:text-headline-lg"
                  {...edit('philosophyHeading')}
                >
                  {content.philosophyHeading}
                </h2>
                <p
                  className="font-body-lg text-body-lg font-light leading-relaxed text-inverse-on-surface/80"
                  {...edit('philosophyParagraph1')}
                >
                  {content.philosophyParagraph1}
                </p>
                <p
                  className="font-body-md text-body-md font-light leading-relaxed text-inverse-on-surface/80"
                  {...edit('philosophyParagraph2')}
                >
                  {content.philosophyParagraph2}
                </p>
                <div className="pt-4 font-display-lg text-3xl text-gold-accent/80 italic">
                  Dr. Hassan
                </div>
              </div>
              <div
                className="relative h-[350px] overflow-hidden rounded-xl md:h-[450px]"
                {...edit('philosophyPhoto')}
              >
                <img
                  src={
                    philosophyPhoto
                      ? urlForImage(philosophyPhoto).width(1000).height(750).fit('crop').url()
                      : philosophyOrchidImg
                  }
                  alt={philosophyPhoto?.alt ?? ''}
                  className="h-full w-full object-cover opacity-90 transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface to-transparent" />
              </div>
            </div>
          </section>

          {/* Clinic Sanctuary & Location Section */}
          <LocationSection id="clinic" />
        </main>
        <Footer />
        <MobileStickyActions />
      </PageWrapper>
    </Skeleton>
  );
}
