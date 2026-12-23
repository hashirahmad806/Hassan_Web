import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { MaskedWords } from '@/components/ui';
import { useMediaQuery } from '@/hooks';
import type { EditAttribute } from '@/lib/sanity/dashboard';
import { HeroVideo } from './HeroVideo';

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
  /**
   * A silent video behind the section, and the photo shown before it plays and on phones.
   * `narrow` is for tall videos: they fill the right side and fade out, so they are not cut too close.
   */
  media?: { video: string; photo: string; narrow?: boolean };
  /** A photo on the right half, as on the homepage. */
  portrait?: { src: string; alt: string; edit?: EditAttribute };
  children?: ReactNode;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** The dark top of every page except the homepage, which has its own. */
export function PageHero({
  label,
  heading,
  accent,
  text,
  media,
  portrait,
  children,
}: PageHeroProps) {
  // Phones get the photo and never download the video
  const isLarge = useMediaQuery('(min-width: 1024px)');
  const hasPicture = Boolean(media || portrait);
  const pictureClass = 'absolute inset-0 h-full w-full object-cover';

  return (
    <section
      className={`relative isolate flex flex-col overflow-hidden bg-night pt-24 text-cream ${
        hasPicture ? 'lg:min-h-[min(86vh,760px)]' : ''
      }`}
    >
      <div
        className={`container-main pointer-events-none relative z-10 w-full ${
          hasPicture ? 'py-10 lg:my-auto lg:py-20' : 'my-auto pb-14 pt-10 lg:pb-20 lg:pt-16'
        }`}
      >
        <div className={`pointer-events-auto ${
            media ? 'lg:w-1/2' : portrait ? 'lg:w-[46%]' : 'max-w-4xl'
          }`}>
          {label?.text && (
            <p className="mb-4 font-body-md text-base text-gold-accent" {...label.edit}>
              {label.text}
            </p>
          )}
          <h1 className="font-headline-lg text-[clamp(38px,5vw,74px)] font-medium leading-[1.1] tracking-[-0.015em]">
            <MaskedWords text={heading.text} edit={heading.edit} baseDelay={0.1} />
            {accent?.text && (
              <>
                {' '}
                <MaskedWords
                  text={accent.text}
                  edit={accent.edit}
                  baseDelay={0.25}
                  className="block italic text-gold-accent"
                />
              </>
            )}
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
          >
            <p
              className="mt-6 max-w-xl font-body-md text-[17px] leading-relaxed text-cream/90 md:text-lg"
              {...text.edit}
            >
              {text.text}
            </p>
            {children}
          </motion.div>
        </div>
      </div>

      {media && (
        <div
          className={`relative aspect-[4/3] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto ${
            media.narrow ? 'hero-fade-left lg:w-[72%]' : ''
          }`}
        >
          <img src={media.photo} alt="" className={`${pictureClass} object-[70%_50%]`} />
          {isLarge && <HeroVideo src={media.video} poster={media.photo} />}
        </div>
      )}
      {media && (
        <div
          aria-hidden="true"
          className="hero-veil pointer-events-none absolute -inset-px hidden lg:block"
        />
      )}

      {portrait && (
        <div
          className="relative aspect-square w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2"
          {...portrait.edit}
        >
          <img
            src={portrait.src}
            alt={portrait.alt}
            className={`${pictureClass} object-[50%_20%]`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night via-transparent via-25% to-transparent lg:-left-px lg:bg-gradient-to-r lg:via-night/20 lg:via-40%"
          />
        </div>
      )}
    </section>
  );
}
