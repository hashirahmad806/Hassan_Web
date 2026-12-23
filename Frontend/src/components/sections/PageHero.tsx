import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { useMediaQuery } from '@/hooks';
import type { EditAttribute } from '@/lib/sanity/dashboard';

interface Words {
  text: string;
  /** Makes the words clickable in the dashboard. */
  edit?: EditAttribute;
}

interface PageHeroProps {
  label?: Words;
  heading: Words;
  /** Second part of the heading, in gold. */
  accent?: Words;
  text: Words;
  /** A silent background video, and the photo shown before it plays and on phones. */
  media?: { video: string; photo: string };
  children?: ReactNode;
}

/** The dark top of every page except the homepage and About. */
export function PageHero({ label, heading, accent, text, media, children }: PageHeroProps) {
  // Phones, and visitors who asked for less movement, get the photo and never download the video
  const canPlay = useMediaQuery('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  const mediaClass = 'absolute inset-0 h-full w-full object-cover';

  return (
    <section
      className={`relative flex flex-col overflow-hidden bg-night pt-24 text-cream ${
        media ? 'lg:min-h-[620px]' : ''
      }`}
    >
      <div
        className={`container-main relative z-10 my-auto w-full ${
          media ? 'py-10 lg:py-20' : 'pb-14 pt-10 lg:pb-20 lg:pt-16'
        }`}
      >
        <motion.div
          className={media ? 'lg:w-[46%]' : 'max-w-4xl'}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {label?.text && (
            <p className="mb-4 font-body-md text-base text-gold-accent" {...label.edit}>
              {label.text}
            </p>
          )}
          <h1 className="text-balance font-headline-lg text-[clamp(38px,4.7vw,68px)] font-medium leading-[1.1] tracking-[-0.015em]">
            <span {...heading.edit}>{heading.text}</span>
            {accent?.text && (
              <>
                {' '}
                <em className="text-gold-accent" {...accent.edit}>
                  {accent.text}
                </em>
              </>
            )}
          </h1>
          <p
            className="mt-6 max-w-xl font-body-md text-[17px] leading-relaxed text-outline-variant md:text-lg"
            {...text.edit}
          >
            {text.text}
          </p>
          {children}
        </motion.div>
      </div>

      {media && (
        <div className="relative aspect-[4/3] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2">
          <img src={media.photo} alt="" className={mediaClass} />
          {canPlay && (
            <video
              src={media.video}
              poster={media.photo}
              autoPlay
              loop
              muted
              playsInline
              aria-hidden="true"
              tabIndex={-1}
              className={mediaClass}
            />
          )}
          {/* Blends the picture into the dark page, as on the homepage */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-night lg:-left-px via-transparent via-25% to-transparent lg:bg-gradient-to-r lg:from-night lg:via-night/40 lg:to-transparent"
          />
        </div>
      )}
    </section>
  );
}
