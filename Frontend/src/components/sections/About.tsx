import { Link } from 'react-router-dom';
import { aboutContent } from '@/content';
import { buttonVariants, EditHint, Reveal } from '@/components/ui';
import { editHome, itemPath } from '@/content/editFields';
import { useHomeContent } from '@/content/SiteContentProvider';
import { urlForImage } from '@/lib/sanity/image';
import talkingPhoto from '@/assets/images/real/dr_hassan_talking.webp';

/** Who the doctor is, on a dark background like the top of the page. */
export function About() {
  const home = useHomeContent();
  const photo = home.aboutPhoto;

  return (
    <section
      id="about"
      className="bg-night py-16 text-cream md:py-28"
      aria-labelledby="about-heading"
    >
      <div className="container-main grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Reveal>
          <div className="overflow-hidden rounded-2xl" {...editHome('aboutPhoto')}>
            <img
              src={
                photo ? urlForImage(photo).width(960).height(1100).fit('crop').url() : talkingPhoto
              }
              alt={photo ? (photo.alt ?? '') : aboutContent.imageAlt}
              loading="lazy"
              className="aspect-[7/8] w-full object-cover object-[center_20%]"
            />
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <p className="font-body-md text-base text-gold-accent" {...editHome('aboutLabel')}>
            {home.aboutLabel}
          </p>
          <h2
            id="about-heading"
            className="mt-3 text-balance font-headline-lg text-4xl leading-[1.12] md:text-5xl"
            {...editHome('aboutHeading')}
          >
            {home.aboutHeading}
          </h2>
          <p
            className="mt-3 font-headline-md text-xl italic text-gold-accent md:text-2xl"
            {...editHome('aboutHeadingAccent')}
          >
            {home.aboutHeadingAccent}
          </p>
          <div className="mt-6 max-w-xl space-y-4 font-body-md text-base leading-relaxed text-cream/90 md:text-lg">
            <p {...editHome('aboutParagraph1')}>{home.aboutParagraph1}</p>
            <p {...editHome('aboutParagraph2')}>{home.aboutParagraph2}</p>
          </div>

          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5 border-t border-cream/20 pt-6">
            {home.aboutStats.slice(0, 3).map((stat) => (
              <div
                key={stat._key ?? stat.label}
                className="flex flex-col-reverse"
                {...editHome(itemPath('aboutStats', stat, 'value'))}
              >
                <dt className="font-body-md text-base text-outline-variant">{stat.label}</dt>
                <dd className="font-headline-md text-3xl text-gold-accent">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-col gap-3 md:flex-row md:flex-wrap">
            <Link to="/about" className={buttonVariants({ variant: 'gold' })}>
              {aboutContent.ctaLabel}
            </Link>
            <Link to="/research" className={buttonVariants({ variant: 'outlineDark' })}>
              Read his research
            </Link>
          </div>

          {home.accreditations.length > 0 && (
            <div className="mt-10 border-t border-cream/20 pt-6">
              <p className="font-body-md text-base text-outline-variant">
                Professional accreditations
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2 font-headline-md text-lg">
                {home.accreditations.map((name) => (
                  <li key={name} {...editHome('accreditations')}>
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>
      </div>

      {home.accreditations.length === 0 && (
        <EditHint edit={editHome('accreditations')}>
          Your professional accreditations appear here. Click to add the first one.
        </EditHint>
      )}
    </section>
  );
}
