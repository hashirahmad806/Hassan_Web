import { useRef, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { createCardsRevealTimeline } from '@/animations/gsap';
import { editHome, itemPath } from '@/content/editFields';
import { photoSource } from '@/content/photoSource';
import { useHomeContent, usePage } from '@/content/SiteContentProvider';
import { groupHref } from '@/content/treatmentGroups';

import cosmeticImg from '@/assets/images/real/proto_case2.jpg';
import implantsImg from '@/assets/images/real/proto_case4.jpg';
import orthodonticsImg from '@/assets/images/real/service_orthodontics.jpg';
import generalImg from '@/assets/images/real/service_general_care.jpg';

/** Photos used until the client uploads his own, in the order of the built-in services. */
const builtInPhotos = [cosmeticImg, implantsImg, orthodonticsImg, generalImg];

/** Moves the photo a little towards the pointer. */
const followPointer = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== 'mouse') return;
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--x', `${((event.clientX - left) / width - 0.5) * 16}px`);
  event.currentTarget.style.setProperty('--y', `${((event.clientY - top) / height - 0.5) * 16}px`);
};

/** Homepage services: one large treatment and up to three smaller ones, all edited by the client. */
export function Treatments() {
  const sectionRef = useRef<HTMLElement>(null);
  const home = useHomeContent();
  const { treatmentGroups } = usePage('servicesPage');
  const services = home.services.filter((service) => service.title);

  useGSAP(
    () => {
      if (!sectionRef.current) return undefined;
      const tl = createCardsRevealTimeline(sectionRef.current);
      return () => tl.kill();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="treatments"
      className="bg-surface py-16 md:py-28"
      aria-labelledby="treatments-heading"
    >
      <div className="container-main">
        <div className="mb-10 flex flex-col justify-between gap-5 md:mb-12 lg:flex-row lg:items-end">
          <h2
            id="treatments-heading"
            className="max-w-2xl text-balance font-headline-lg text-4xl leading-[1.12] text-charcoal-text md:text-5xl"
            {...editHome('servicesHeading')}
          >
            {home.servicesHeading}
          </h2>
          <p
            className="max-w-sm font-body-md text-base leading-relaxed text-on-surface-variant"
            {...editHome('servicesText')}
          >
            {home.servicesText}
          </p>
        </div>

        <div className="grid gap-5 lg:auto-rows-fr lg:grid-cols-[1.25fr_1fr] lg:gap-6">
          {services.map((service, index) => {
            const isLarge = index === 0;
            const src = photoSource(
              service,
              index,
              builtInPhotos,
              isLarge ? [1000, 950] : [600, 500],
            );
            const edit = (field: string) => editHome(itemPath('services', service, field));

            return (
              <Link
                key={service._key ?? index}
                to={groupHref(treatmentGroups, service.opens)}
                data-reveal-card
                onPointerMove={followPointer}
                // Without this, a click beside the text would leave the page being edited
                {...editHome(itemPath('services', service))}
                className={`group relative flex overflow-hidden rounded-2xl ${
                  isLarge
                    ? `min-h-[420px] items-end bg-night text-white lg:min-h-[620px] ${
                        services.length > 1 ? '' : 'lg:col-span-2'
                      }`
                    : 'min-h-[180px] bg-surface-container-lowest shadow-[0_1px_0_#e8ddcf] transition-shadow duration-300 hover:shadow-[0_14px_36px_rgba(110,92,60,0.14)]'
                }`}
                style={
                  isLarge && services.length > 1
                    ? { gridRow: `span ${services.length - 1}` }
                    : undefined
                }
              >
                {src && (
                  <div
                    className={
                      isLarge ? 'absolute inset-0' : 'relative w-[38%] shrink-0 overflow-hidden'
                    }
                    {...edit('photo')}
                  >
                    <img
                      src={src}
                      alt={service.photo?.asset ? (service.photo.alt ?? '') : ''}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:translate-x-[var(--x,0)] motion-safe:group-hover:translate-y-[var(--y,0)] motion-safe:group-hover:scale-[1.06]"
                    />
                    {isLarge && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/95 via-night/35 to-transparent"
                      />
                    )}
                  </div>
                )}

                <div
                  className={
                    isLarge ? 'relative p-7 md:p-10' : 'relative flex-1 self-center p-5 sm:p-7'
                  }
                >
                  <h3
                    className={`font-headline-md leading-tight ${
                      isLarge ? 'text-3xl md:text-4xl' : 'text-xl text-charcoal-text sm:text-2xl'
                    }`}
                    {...edit('title')}
                  >
                    {service.title}
                  </h3>
                  {service.description && (
                    <p
                      className={`mt-2 font-body-md leading-relaxed ${
                        isLarge
                          ? 'max-w-md text-base text-white/85'
                          : 'text-[15px] text-on-surface-variant'
                      }`}
                      {...edit('description')}
                    >
                      {service.description}
                    </p>
                  )}
                  {service.price && (
                    <p
                      className={`mt-2 font-body-md text-[15px] font-medium ${
                        isLarge ? 'text-white' : 'text-charcoal-text'
                      }`}
                      {...edit('price')}
                    >
                      {service.price}
                    </p>
                  )}
                  <span
                    className={`mt-4 inline-flex items-center gap-2 font-body-md text-[15px] font-semibold ${
                      isLarge ? 'text-gold-accent' : 'text-primary'
                    }`}
                  >
                    See details
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-outline-variant/60 pt-6 font-body-md text-base sm:flex-row sm:items-center">
          <p className="text-on-surface-variant" {...editHome('servicesNote')}>
            {home.servicesNote}
          </p>
          <Link
            to="/services"
            className="inline-flex shrink-0 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
          >
            See all treatments
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
