import { Link } from 'react-router-dom';
import { Skeleton } from 'boneyard-js/react';
import {
  ArrowRight,
  Sparkles,
  Sun,
  ShieldCheck,
  CircleDot,
  Combine,
  HeartHandshake,
  Focus,
  Microscope,
  type LucideIcon,
} from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { ServicesHero } from '@/components/sections';
import { editPage, itemPath } from '@/content/editFields';
import { usePage } from '@/content/SiteContentProvider';
import { groupId } from '@/content/treatmentGroups';

const edit = editPage('servicesPage');

/** Pictures of the built-in treatments; anything the client adds gets a neutral one. */
const treatmentIcons: Record<string, LucideIcon> = {
  'Porcelain Crowns': Combine,
  'Porcelain Veneers': Sparkles,
  'Professional Whitening': Sun,
  'Comprehensive Exams': ShieldCheck,
  'Periodontal Therapy': HeartHandshake,
};
const standardIcons = [Focus, Microscope];

const twoDigits = (index: number) => String(index + 1).padStart(2, '0');

/**
 * Services directory page — complete portfolio matching luxury design.
 */
export default function ServicesPage() {
  const content = usePage('servicesPage');

  return (
    <Skeleton name="services" loading={false}>
      <PageWrapper>
        <Header />
        <main className="min-h-screen">
          {/* Cinematic Services Hero with Ambient Video */}
          <ServicesHero />

          {/* Clinical Excellence Section */}
          <section
            id="clinical-excellence"
            className="border-y border-outline-variant/30 bg-surface-container-low py-16 md:py-24"
          >
            <div className="container-main">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-16">
                <div className="lg:col-span-1">
                  <span className="mb-3 inline-flex items-center gap-1.5 font-label-caps text-xs uppercase tracking-widest text-gold-accent font-semibold">
                    <Sparkles size={12} />
                    <span {...edit('standardsLabel')}>{content.standardsLabel}</span>
                  </span>
                  <h2
                    className="mb-4 font-headline-lg text-headline-lg-mobile text-primary md:text-headline-lg"
                    {...edit('standardsHeading')}
                  >
                    {content.standardsHeading}
                  </h2>
                  <p
                    className="font-body-md text-on-secondary-container"
                    {...edit('standardsText')}
                  >
                    {content.standardsText}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:col-span-2">
                  {content.standards.map((item, index) => {
                    const Icon = standardIcons[index % standardIcons.length];
                    return (
                      <div
                        key={item._key ?? index}
                        className="space-y-3 rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm transition-all duration-300 hover:border-gold-accent/40"
                      >
                        <div className="flex items-center gap-3 text-gold-accent">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold-accent/30 bg-gold-accent/10">
                            <Icon size={20} />
                          </div>
                          <h3
                            className="font-headline-md text-xl text-primary"
                            {...edit(itemPath('standards', item, 'title'))}
                          >
                            {item.title}
                          </h3>
                        </div>
                        <p
                          className="font-body-md text-sm text-on-surface-variant leading-relaxed"
                          {...edit(itemPath('standards', item, 'description'))}
                        >
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Four Pillars of Clinical Precision (Replaces redundant metrics band) */}
          <section className="border-b border-outline-variant/30 bg-[#161310] py-14 text-[#f0e8d8]">
            <div className="container-main">
              <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end border-b border-white/10 pb-6">
                <div>
                  <span
                    className="font-label-caps text-xs uppercase tracking-widest text-gold-accent font-bold"
                    {...edit('pillarsLabel')}
                  >
                    {content.pillarsLabel}
                  </span>
                  <h3
                    className="mt-1 font-display-lg text-2xl md:text-3xl text-[#f0e8d8]"
                    {...edit('pillarsHeading')}
                  >
                    {content.pillarsHeading}
                  </h3>
                </div>
                <p
                  className="max-w-md font-body-md text-xs text-[#f0e8d8]/60 leading-relaxed"
                  {...edit('pillarsText')}
                >
                  {content.pillarsText}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {content.pillars.map((item, index) => (
                  <div
                    key={item._key ?? index}
                    className="relative space-y-2 border-l border-gold-accent/30 pl-5"
                  >
                    <span className="font-label-caps text-[11px] font-bold text-gold-accent tracking-widest">
                      {twoDigits(index)}
                    </span>
                    <h4
                      className="font-headline-md text-lg text-[#f0e8d8]"
                      {...edit(itemPath('pillars', item, 'title'))}
                    >
                      {item.title}
                    </h4>
                    <p
                      className="font-body-md text-xs leading-relaxed text-[#f0e8d8]/60"
                      {...edit(itemPath('pillars', item, 'description'))}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Categories Directory */}
          <div id="treatment-directory" className="space-y-24 py-16 md:py-24">
            {content.treatmentGroups.map((cat, groupIndex) => (
              <section
                key={groupId(cat) ?? groupIndex}
                id={groupId(cat)}
                className="container-main border-b border-outline-variant/30 pb-20 last:border-b-0"
              >
                <div className="flex flex-col gap-12 lg:flex-row lg:gap-16">
                  <div className="top-32 self-start lg:w-1/3 lg:sticky">
                    <span className="mb-4 block font-label-caps text-xs uppercase tracking-widest text-primary/60 font-semibold">
                      {twoDigits(groupIndex)} · Specialized Discipline
                    </span>
                    <h2
                      className="mb-4 font-display-lg text-headline-lg text-primary"
                      {...edit(itemPath('treatmentGroups', cat, 'title'))}
                    >
                      {cat.title}
                    </h2>
                    <p
                      className="mb-6 font-body-md text-on-surface-variant leading-relaxed"
                      {...edit(itemPath('treatmentGroups', cat, 'subtitle'))}
                    >
                      {cat.subtitle}
                    </p>

                    {(cat.indications ?? []).length > 0 && (
                      <div
                        className="relative overflow-hidden rounded-xl border border-gold-accent/25 bg-surface-container-low p-6 shadow-sm"
                        {...edit(itemPath('treatmentGroups', cat, 'indications'))}
                      >
                        <div className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2 border-gold-accent/30 pointer-events-none rounded-tr-xl" />
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-accent/20 bg-gold-accent/10 px-3 py-1 font-label-caps text-[10px] font-bold uppercase tracking-wider text-primary">
                          <Sparkles size={11} className="text-gold-accent" />
                          <span>Clinical Indications</span>
                        </div>
                        <ul className="space-y-2.5 text-sm text-on-surface-variant">
                          {cat.indications?.map((ind) => (
                            <li key={ind} className="flex items-start gap-2.5">
                              <span className="mt-1 text-gold-accent font-bold text-xs select-none">
                                ✦
                              </span>
                              <span className="leading-snug">{ind}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:w-2/3">
                    {(cat.treatments ?? [])
                      .filter((card) => card.title)
                      .map((card, index) => {
                        const cardEdit = (field: string) =>
                          edit(
                            itemPath(
                              'treatmentGroups',
                              cat,
                              card._key ? `treatments:${card._key}.${field}` : 'treatments',
                            ),
                          );
                        const Icon = treatmentIcons[card.title] ?? CircleDot;
                        return (
                          <div
                            key={card._key ?? index}
                            className="glass-panel flex flex-col justify-between rounded-xl border border-outline-variant/30 p-8 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-gold-accent/60 hover:shadow-md"
                          >
                            <div>
                              <div className="mb-6 flex items-center justify-between">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/10 bg-surface-container-low text-primary shadow-xs">
                                  <Icon size={22} />
                                </div>
                                <span className="rounded-full border border-gold-accent/25 bg-gold-accent/5 px-2.5 py-0.5 font-label-caps text-[9px] uppercase tracking-wider text-primary font-bold">
                                  Bespoke Care
                                </span>
                              </div>
                              <h3
                                className="mb-3 font-headline-md text-2xl text-primary"
                                {...cardEdit('title')}
                              >
                                {card.title}
                              </h3>
                              <p
                                className="mb-5 font-body-md text-sm text-on-surface-variant leading-relaxed"
                                {...cardEdit('description')}
                              >
                                {card.description}
                              </p>
                              {card.benefit && (
                                <div
                                  className="mb-6 rounded-lg border border-gold-accent/20 bg-gold-accent/5 p-3.5"
                                  {...cardEdit('benefit')}
                                >
                                  <span className="font-label-caps text-[10px] font-bold uppercase tracking-wider text-primary block mb-0.5">
                                    Clinical Benefit:
                                  </span>
                                  <p className="font-body-md text-xs text-on-surface-variant leading-snug">
                                    {card.benefit}
                                  </p>
                                </div>
                              )}
                            </div>
                            <Link
                              to="/contact"
                              className="inline-flex items-center gap-2 font-label-caps text-xs uppercase tracking-widest text-primary font-bold transition-all duration-200 hover:text-gold-accent hover:gap-3"
                            >
                              <span>Schedule Treatment</span>
                              <ArrowRight size={14} />
                            </Link>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </main>
        <Footer />
        <MobileStickyActions />
      </PageWrapper>
    </Skeleton>
  );
}
