import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import { ArrowRight, Phone } from 'lucide-react';
import { doctorProfile } from '@/content';
import { editContact, editHome, itemPath } from '@/content/editFields';
import { clinicHours } from '@/content/clinicHours';
import { builtInPapers } from '@/content/scholarlyContent';
import { useContact, useHomeContent } from '@/content/SiteContentProvider';
import { useResearch } from '@/hooks/useResearch';
import { urlForImage } from '@/lib/sanity/image';
import type { EditAttribute } from '@/lib/sanity/dashboard';
import { formatPhoneLink } from '@/utils';
import { usePreloaderStore } from '@/store/preloaderStore';
import styles from './Hero.module.css';

import profileImg from '@/assets/images/real/dr_hassan_clinic_portrait.jpg';

/* ── Constants ──────────────────────────────────────────────── */
const EASE = [0.22, 1, 0.36, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/* ── Word-mask animated text component ─────────────────────── */
/**
 * Splits text into words and reveals each word by clipping it upward.
 * Classic luxury-brand "curtain reveal" effect.
 */
function MaskedWords({
  text,
  className,
  baseDelay = 0,
  stagger = 0.09,
  edit,
}: {
  text: string;
  className?: string;
  baseDelay?: number;
  stagger?: number;
  edit?: EditAttribute;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10px' });

  return (
    <span ref={ref} className={className} aria-label={text} {...edit}>
      {text.split(' ').map((word, i) => (
        <span key={i} className={styles.wordClip}>
          <motion.span
            className={styles.wordInner}
            initial={{ y: '110%', opacity: 0 }}
            animate={inView ? { y: '0%', opacity: 1 } : undefined}
            transition={{
              duration: 0.75,
              ease: EASE_OUT,
              delay: baseDelay + i * stagger,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Simple character blur-in for subtitles */
function FadeReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10px' });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ── Hero component ─────────────────────────────────────────── */
/** Top of the homepage: the doctor's photo, one clear invitation, and facts visitors can check. */
export function Hero() {
  const hasSeenIntro = usePreloaderStore((s) => s.hasSeenIntro);
  const d = hasSeenIntro ? 0 : 0.7;
  const home = useHomeContent();
  const contact = useContact();
  const research = useResearch();
  const photo = home.heroPhoto;

  // The built-in papers hold the place while the real list loads
  const paperCount = (research?.papers ?? builtInPapers).length;
  const addressParts = contact.address.split(',').map((part) => part.trim());
  const city = addressParts.pop();
  const [mainHours, nextHours] = clinicHours(contact);

  return (
    <section className={styles.hero} aria-label="Introduction">
      <motion.div
        className={styles.photo}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.1, ease: EASE, delay: d }}
        {...editHome('heroPhoto')}
      >
        <img
          src={photo ? urlForImage(photo).width(1100).height(1200).fit('crop').url() : profileImg}
          alt={photo ? (photo.alt ?? '') : doctorProfile.imageAlt}
          className={styles.photoImg}
        />
      </motion.div>

      <div className={`container-main ${styles.content}`}>
        <h1
          className={styles.headline}
          aria-label={`${home.heroHeading} ${home.heroHeadingAccent}`}
        >
          <MaskedWords
            text={home.heroHeading}
            edit={editHome('heroHeading')}
            className={styles.headlineLine}
            baseDelay={d + 0.15}
            stagger={0.1}
          />{' '}
          <MaskedWords
            text={home.heroHeadingAccent}
            edit={editHome('heroHeadingAccent')}
            className={`${styles.headlineLine} ${styles.headlineAccent}`}
            baseDelay={d + 0.32}
            stagger={0.1}
          />
        </h1>

        <FadeReveal delay={d + 0.5}>
          <p className={styles.text} {...editHome('heroText')}>
            {home.heroText}
          </p>
        </FadeReveal>

        <FadeReveal delay={d + 0.62} className={styles.buttons}>
          <Link to="/contact" className={styles.buttonGold}>
            <span {...editHome('heroButton')}>{home.heroButton}</span>
          </Link>
          <a href={formatPhoneLink(contact.phone)} className={styles.buttonOutline}>
            <Phone size={16} aria-hidden="true" />
            <span>
              <span {...editHome('heroCallButton')}>{home.heroCallButton}</span>{' '}
              <span {...editContact('phone')}>{contact.phone}</span>
            </span>
          </a>
        </FadeReveal>
      </div>

      <FadeReveal delay={d + 0.75} className={`container-main ${styles.factsWrap}`}>
        <ul className={styles.facts}>
          {home.heroStats.map((stat) => (
            <li key={stat._key ?? stat.label} className={styles.fact}>
              <span
                className={styles.factValue}
                {...editHome(itemPath('heroStats', stat, 'value'))}
              >
                {stat.value}
              </span>
              <span className={styles.factText} {...editHome(itemPath('heroStats', stat, 'label'))}>
                {stat.label}
              </span>
            </li>
          ))}
          {paperCount > 0 && (
            <li className={styles.fact}>
              <Link to="/research" className={styles.factLink}>
                <span className={styles.factValue}>
                  {paperCount} published {paperCount === 1 ? 'paper' : 'papers'}
                </span>
                <span className={styles.factAction}>
                  Read the research <ArrowRight size={15} aria-hidden="true" />
                </span>
              </Link>
            </li>
          )}
          <li className={styles.fact}>
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.factLink}
              {...editContact('address')}
            >
              <span className={styles.factValue}>{city}</span>
              <span className={styles.factText}>{addressParts.join(', ')}</span>
            </a>
          </li>
          <li className={styles.fact} {...editContact('hours')}>
            <span className={styles.factValue}>{mainHours.day}</span>
            <span className={styles.factText}>{mainHours.time}</span>
            {nextHours && (
              <span className={styles.factText}>
                {nextHours.day} {nextHours.time}
              </span>
            )}
          </li>
        </ul>
      </FadeReveal>
    </section>
  );
}
