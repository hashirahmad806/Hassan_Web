import { Link } from 'react-router-dom';
import { Skeleton } from 'boneyard-js/react';
import { ArrowRight, Check } from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { AddedSections, ServicesHero } from '@/components/sections';
import { buttonVariants, EditHint, SectionHeading } from '@/components/ui';
import { editPage, itemPath } from '@/content/editFields';
import { photoSource } from '@/content/photoSource';
import { usePage } from '@/content/SiteContentProvider';
import { groupId, groupPhotos, namedTreatments, treatmentId } from '@/content/treatmentGroups';
import veneersPhoto from '@/assets/images/real/proto_case1.jpg';
import implantsPhoto from '@/assets/images/real/proto_case4.jpg';
import orthodonticsPhoto from '@/assets/images/real/service_orthodontics.jpg';
import carePhoto from '@/assets/images/real/service_general_care.jpg';

const edit = editPage('servicesPage');
const builtInPhotos = [veneersPhoto, implantsPhoto, orthodonticsPhoto, carePhoto];

/** Every treatment, by group, with what it is and who it helps. */
export default function ServicesPage() {
  const content = usePage('servicesPage');

  const photos = content.heroPhotos.flatMap((item, index) => {
    const src = photoSource(item, index, builtInPhotos, [1100, 480]);
    return src ? [{ ...item, src }] : [];
  });
  const photoOf = groupPhotos(content.treatmentGroups, photos);

  return (
    <Skeleton name="services" loading={false}>
      <PageWrapper>
        <Header />
        <main className="min-h-screen">
          <ServicesHero />
          <AddedSections page="servicesPage" place="top" />
          <nav
            aria-label="Kinds of treatment"
            className="sticky top-[71px] z-30 border-b border-outline-variant bg-surface/95 backdrop-blur"
          >
            <ul className="container-main flex gap-x-8 overflow-x-auto [scrollbar-width:none] lg:justify-between">
              {content.treatmentGroups.map((group, index) => (
                <li key={groupId(group) ?? index} className="shrink-0">
                  <a
                    href={`#${groupId(group)}`}
                    className="flex min-h-14 items-center whitespace-nowrap font-body-md text-base font-medium text-on-surface underline-offset-8 hover:text-gold-deep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-deep"
                  >
                    {group.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div id="treatment-directory" className="bg-surface">
            {content.treatmentGroups.map((group, groupIndex) => {
              const photo = photoOf[groupIndex];
              return (
                <section
                  key={groupId(group) ?? groupIndex}
                  id={groupId(group)}
                  className={`scroll-mt-[120px] py-16 md:py-24 ${groupIndex % 2 ? 'bg-sand/50' : ''}`}
                >
                  <div className="container-main grid gap-10 lg:grid-cols-3 lg:gap-16">
                    <div className="self-start lg:sticky lg:top-40">
                      <SectionHeading
                        heading={group.title}
                        description={group.subtitle}
                        headingEdit={edit(itemPath('treatmentGroups', group, 'title'))}
                        descriptionEdit={edit(itemPath('treatmentGroups', group, 'subtitle'))}
                      />
                      {(group.indications ?? []).length > 0 && (
                        <div
                          className="mt-8"
                          {...edit(itemPath('treatmentGroups', group, 'indications'))}
                        >
                          <h3 className="font-body-md text-base font-semibold text-charcoal-text">
                            Helps with
                          </h3>
                          <ul className="mt-3 space-y-2 font-body-md text-base text-on-surface-variant">
                            {group.indications?.map((item) => (
                              <li key={item} className="flex gap-3">
                                <Check
                                  size={18}
                                  className="mt-1 shrink-0 text-gold-deep"
                                  aria-hidden="true"
                                />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <Link to="/contact" className={buttonVariants({ className: 'mt-8' })}>
                        Book Consultation
                      </Link>
                    </div>

                    <div className="lg:col-span-2">
                      {photo && (
                        <figure className="mb-10" {...edit(itemPath('heroPhotos', photo, 'photo'))}>
                          <img
                            src={photo.src}
                            alt={photo.photo?.alt ?? ''}
                            loading="lazy"
                            className="aspect-[16/9] w-full rounded-2xl object-cover md:aspect-[21/9]"
                          />
                          <figcaption className="mt-3 font-body-md text-base text-on-surface-variant">
                            {photo.title}
                          </figcaption>
                        </figure>
                      )}
                      <ul className="divide-y divide-outline-variant border-y border-outline-variant">
                        {namedTreatments(group).map((treatment, index) => {
                          const editTreatment = (field: string) =>
                            edit(
                              itemPath(
                                'treatmentGroups',
                                group,
                                treatment._key
                                  ? `treatments:${treatment._key}.${field}`
                                  : 'treatments',
                              ),
                            );
                          return (
                            <li
                              key={treatment._key ?? index}
                              id={treatmentId(group, treatment)}
                              className="grid gap-3 py-8 md:grid-cols-[2fr_3fr] md:gap-8"
                            >
                              <h3
                                className="font-headline-md text-2xl text-charcoal-text"
                                {...editTreatment('title')}
                              >
                                {treatment.title}
                              </h3>
                              <div className="font-body-md text-base leading-relaxed text-on-surface-variant">
                                <p {...editTreatment('description')}>{treatment.description}</p>
                                {treatment.benefit && (
                                  <p
                                    className="mt-3 font-medium text-gold-deeper"
                                    {...editTreatment('benefit')}
                                  >
                                    {treatment.benefit}
                                  </p>
                                )}
                                <Link
                                  to={`/contact?category=${encodeURIComponent(treatment.title)}`}
                                  aria-label={`Ask about ${treatment.title}`}
                                  className={buttonVariants({
                                    variant: 'link',
                                    size: 'text',
                                    className: 'mt-2',
                                  })}
                                >
                                  Ask about this treatment
                                  <ArrowRight size={18} aria-hidden="true" />
                                </Link>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          <AddedSections page="servicesPage" place="middle" />

          <section
            id="clinical-excellence"
            className="border-t border-outline-variant py-16 md:py-24"
          >
            <div className="container-main grid gap-10 lg:grid-cols-3 lg:gap-16">
              <SectionHeading
                label={content.standardsLabel}
                heading={content.standardsHeading}
                description={content.standardsText}
                labelEdit={edit('standardsLabel')}
                headingEdit={edit('standardsHeading')}
                descriptionEdit={edit('standardsText')}
              />
              <div className="grid gap-10 md:grid-cols-2 lg:col-span-2">
                {content.standards.map((item, index) => (
                  <div key={item._key ?? index} className="border-t-2 border-gold-accent pt-5">
                    <h3
                      className="font-headline-md text-2xl text-charcoal-text"
                      {...edit(itemPath('standards', item, 'title'))}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-3 font-body-md text-base leading-relaxed text-on-surface-variant"
                      {...edit(itemPath('standards', item, 'description'))}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {content.pillars.length > 0 ? (
            <section className="bg-night py-16 text-cream md:py-24">
              <div className="container-main">
                <SectionHeading
                  tone="dark"
                  label={content.pillarsLabel}
                  heading={content.pillarsHeading}
                  description={content.pillarsText}
                  labelEdit={edit('pillarsLabel')}
                  headingEdit={edit('pillarsHeading')}
                  descriptionEdit={edit('pillarsText')}
                />
                <ul className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                  {content.pillars.map((item, index) => (
                    <li key={item._key ?? index} className="border-t border-gold-accent/50 pt-5">
                      <h3
                        className="font-headline-md text-xl"
                        {...edit(itemPath('pillars', item, 'title'))}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="mt-3 font-body-md text-base leading-relaxed text-outline-variant"
                        {...edit(itemPath('pillars', item, 'description'))}
                      >
                        {item.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : (
            <EditHint edit={edit('pillars')}>
              Click here to add what the clinic is proud of, such as its equipment. Visitors do not
              see this box.
            </EditHint>
          )}
          <AddedSections page="servicesPage" place="bottom" />
        </main>
        <Footer />
        <MobileStickyActions />
      </PageWrapper>
    </Skeleton>
  );
}
