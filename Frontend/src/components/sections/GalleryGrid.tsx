import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Star,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Phone,
} from 'lucide-react';
import { caseStudies, galleryCategories, testimonials } from '@/content';
import { useContact } from '@/content/SiteContentProvider';
import { useSanityList } from '@/hooks/useSanityList';
import { urlForImage } from '@/lib/sanity/image';
import { editable } from '@/lib/sanity/dashboard';
import { galleryCasesQuery, testimonialsQuery } from '@/lib/sanity/queries';
import { fetchSanityGalleryCases, fetchSanityTestimonials } from '@/lib/sanity/services';
import type { GalleryCase, SanityTestimonial } from '@/lib/sanity/types';
import { useGalleryStore } from '@/store';
import { formatPhoneLink, formatWhatsAppLink } from '@/utils';
import { ClinicalExperiences } from './ClinicalExperiences';
import styles from './GalleryGrid.module.css';

import protoCase1 from '@/assets/images/real/proto_case1.jpg';
import protoCase2 from '@/assets/images/real/proto_case2.jpg';
import protoCase3 from '@/assets/images/real/proto_case3.jpg';
import protoCase4 from '@/assets/images/real/proto_case4.jpg';

const caseImageMap: Record<string, string> = {
  'case-021': protoCase1,
  'case-042': protoCase2,
  'case-089': protoCase3,
  'case-112': protoCase4,
  'case-135': protoCase2,
};

/** Treatment names. Keys match the options in the Sanity Studio. */
const treatmentLabels: Record<string, string> = {
  veneers: 'Veneers',
  whitening: 'Teeth Whitening',
  aligners: 'Braces & Aligners',
  implants: 'Dental Implants',
  'composite-bonding': 'Composite Bonding',
  crowns: 'Crowns & Bridges',
  'full-mouth': 'Full Smile Makeover',
};

interface CaseView {
  id: string;
  reference: string;
  title: string;
  category: string;
  photos: { src: string; alt: string; label?: string }[];
  details: { heading: string; text: string }[];
}

interface ReviewView {
  id: string;
  author: string;
  initials: string;
  quote: string;
  rating: number;
  badge?: string;
  procedure?: string;
  outcome?: string;
}

const builtInCases: CaseView[] = caseStudies.map((item) => ({
  id: item.id,
  reference: item.caseNumber,
  title: item.title,
  category: item.category,
  photos: [
    { src: caseImageMap[item.id] || protoCase1, alt: item.afterAlt, label: 'Verified Outcome' },
  ],
  details: [
    { heading: '01 · Challenge', text: item.challenge },
    { heading: '02 · Solution', text: item.solution },
    { heading: '03 · Result', text: item.result },
  ],
}));

const builtInReviews: ReviewView[] = testimonials.map((t) => ({
  ...t,
  id: t.author,
  badge: '5.0 · Verified Case',
}));

/** While someone is still filling in a form in the dashboard, the preview receives unfinished items. */
const isCompleteCase = (item: GalleryCase) =>
  Boolean(item.caseTitle && item.beforeImage?.asset && item.afterImage?.asset);
const isCompleteReview = (review: SanityTestimonial) => Boolean(review.patientName && review.quote);

function toCaseView(item: GalleryCase): CaseView {
  const photo = (image: GalleryCase['beforeImage'], label: string) => ({
    src: urlForImage(image).width(800).height(1000).fit('crop').url(),
    alt: image.alt,
    label,
  });
  return {
    id: item._id,
    reference: 'Before & After',
    title: item.caseTitle,
    category: treatmentLabels[item.procedureCategory] ?? 'Dental Treatment',
    photos: [photo(item.beforeImage, 'Before'), photo(item.afterImage, 'After')],
    details: [
      { heading: 'Treatment', text: item.notes ?? '' },
      { heading: 'Time taken', text: item.duration ?? '' },
    ].filter((detail) => detail.text),
  };
}

function toReviewView(review: SanityTestimonial): ReviewView {
  return {
    id: review._id,
    author: review.patientName,
    initials: review.patientName
      .split(/\s+/)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    quote: review.quote,
    rating: review.rating,
    badge: review.verifiedPatient ? 'Verified Patient' : undefined,
    procedure: review.procedure,
  };
}

/**
 * Filterable gallery grid for clinical case studies matching design specifications.
 */
export function GalleryGrid() {
  const siteConfig = useContact();
  const { activeCategory, setActiveCategory } = useGalleryStore();

  const sanityCases = useSanityList<GalleryCase>(fetchSanityGalleryCases, galleryCasesQuery).filter(
    isCompleteCase,
  );
  const sanityReviews = useSanityList<SanityTestimonial>(
    fetchSanityTestimonials,
    testimonialsQuery,
  ).filter(isCompleteReview);

  // The built-in cases and reviews stay until the doctor adds the first one of each
  const hasSanityCases = sanityCases.length > 0;
  const cases = hasSanityCases ? sanityCases.map(toCaseView) : builtInCases;
  const reviews = sanityReviews.length > 0 ? sanityReviews.map(toReviewView) : builtInReviews;
  const categories = hasSanityCases
    ? ['All Cases', ...new Set(cases.map((item) => item.category))]
    : galleryCategories;

  const selectedCategory = categories.includes(activeCategory) ? activeCategory : 'All Cases';
  const filtered =
    selectedCategory === 'All Cases'
      ? cases
      : cases.filter((item) => item.category === selectedCategory);

  return (
    <section className="bg-surface py-section-padding-mobile md:py-section-padding-desktop">
      {/* ── 1. Hero Intro Header & Clinical Approach ─────────────── */}
      <div className="container-main mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-accent/40 bg-gold-accent/10 px-4 py-1.5 font-label-caps text-xs uppercase tracking-widest text-gold-accent">
          <Sparkles size={12} aria-hidden="true" />
          <span>Documented Clinical Archive</span>
        </div>
        <h2 className="mb-6 font-headline-lg text-headline-lg-mobile text-charcoal-text md:text-headline-lg">
          Clinical Case Studies
        </h2>
        <p className="mx-auto max-w-2xl font-body-lg text-secondary">
          An archive of clinical excellence. Explore detailed accounts of complex oral
          rehabilitations, where meticulous scientific planning meets refined aesthetic execution.
        </p>

        {/* The Clinical Approach Philosophy Card */}
        <div className={styles.approachBlock}>
          <h3 className={styles.approachTitle}>The Clinical Approach</h3>
          <p className={styles.approachText}>
            Every case presented here is a testament to our core philosophy: balancing form and
            function. By utilizing state-of-the-art diagnostic imaging and conservative, biomimetic
            principles, we achieve outcomes that are structurally sound and visually imperceptible
            from natural dentition.
          </p>
        </div>

        {/* Filter Buttons Toolbar */}
        <div className={styles.filterNav} role="tablist" aria-label="Case study categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              onClick={() => setActiveCategory(category)}
              className={[
                styles.filterBtn,
                selectedCategory === category ? styles.filterBtnActive : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* ── 2. Filtered Case Studies List with Smooth Transitions ──── */}
      <div className="container-main space-y-24 py-8 md:py-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-24"
          >
            {filtered.map((item, index) => {
              const isEven = index % 2 === 0;
              const inquiryUrl = `/contact?case=${encodeURIComponent(item.reference)}&title=${encodeURIComponent(item.title)}&category=${encodeURIComponent(item.category)}`;
              const whatsappInquiryUrl = formatWhatsAppLink(siteConfig.whatsapp, `Hello Dr. Hassan, I am viewing ${item.reference}: "${item.title}" (${item.category}) in your gallery and would like to inquire about a similar treatment consultation.`);

              return (
                <article
                  key={item.id}
                  {...(hasSanityCases && editable(item.id, 'galleryCase', 'caseTitle'))}
                  className="group grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
                >
                  <div className={`lg:col-span-7 ${isEven ? '' : 'lg:order-2'}`}>
                    <div className="museum-frame relative overflow-hidden border border-outline-variant/60 bg-white p-3 shadow-sm transition-transform duration-700 hover:scale-[1.01]">
                      <div className={`grid gap-2 ${item.photos.length > 1 ? 'grid-cols-2' : ''}`}>
                        {item.photos.map((photo) => (
                          <div
                            key={photo.src}
                            className={`relative w-full overflow-hidden rounded-sm bg-surface-container ${
                              item.photos.length > 1 ? 'aspect-[4/5]' : 'aspect-[16/10]'
                            }`}
                          >
                            <img
                              src={photo.src}
                              alt={photo.alt}
                              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                            />
                            <div className="absolute bottom-3 right-3 rounded-full bg-charcoal-text/80 px-3 py-1 font-label-caps text-[10px] uppercase tracking-widest text-white backdrop-blur-md border border-white/10">
                              {photo.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={`space-y-6 lg:col-span-5 ${isEven ? '' : 'lg:order-1'}`}>
                    <div className="flex items-center gap-4">
                      <span className="font-label-caps text-label-caps uppercase tracking-widest text-gold-accent font-semibold">
                        {item.reference}
                      </span>
                      <span className="h-px w-12 bg-outline-variant" aria-hidden="true" />
                      <span className="font-label-caps text-label-caps uppercase tracking-widest text-secondary">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="font-headline-lg text-2xl text-charcoal-text md:text-3xl leading-tight">
                      {item.title}
                    </h3>

                    {/* Structured 3-Part Diagnostic Panel */}
                    <div className={styles.diagnosticGrid}>
                      {item.details.map((detail) => (
                        <div key={detail.heading} className={styles.diagnosticItem}>
                          <div className={styles.diagnosticHeader}>
                            <span className={styles.diagnosticBadge}>{detail.heading}</span>
                          </div>
                          <p className={styles.diagnosticBody}>{detail.text}</p>
                        </div>
                      ))}
                    </div>

                    {/* Architectural Luxury CTAs */}
                    <div className={styles.caseCtaGroup}>
                      <Link to={inquiryUrl} className={styles.casePrimaryBtn}>
                        <span>Inquire About Similar Case</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      <a
                        href={whatsappInquiryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Inquire about ${item.reference} on WhatsApp`}
                        className={styles.caseWaBtn}
                      >
                        <MessageCircle size={14} aria-hidden="true" />
                        <span>WhatsApp Concierge</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Clinical Experiences in Motion (ASH Aesthetics + Surgical Mastery) */}
      <ClinicalExperiences />

      {/* Voices of Transformation Testimonials */}
      <section
        className={styles.testimonialsSection}
        aria-labelledby="voices-of-transformation-heading"
      >
        <div className={styles.ambientGlow} aria-hidden="true" />

        <div className={styles.container}>
          <div className={styles.header}>
            <div className={styles.labelTag}>
              <Sparkles size={12} className={styles.labelIcon} aria-hidden="true" />
              <span>Patient Perspectives · Verified Results</span>
            </div>
            <h2 id="voices-of-transformation-heading" className={styles.headline}>
              Voices of Transformation &amp;{' '}
              <span className={styles.headlineAccent}>Lasting Confidence</span>
            </h2>
            <p className={styles.subheading}>
              Direct accounts of restorative precision, aesthetic smile makeovers, and life-changing
              patient care under the clinical stewardship of Dr. Hassan Salman.
            </p>
          </div>

          <div className={styles.testimonialGrid}>
            {reviews.map((t) => (
              <article
                key={t.id}
                {...(sanityReviews.length > 0 && editable(t.id, 'testimonial', 'patientName'))}
                className={styles.testimonialCard}
              >
                <div className={`${styles.corner} ${styles.cornerTL}`} aria-hidden="true" />
                <div className={`${styles.corner} ${styles.cornerBR}`} aria-hidden="true" />
                <div className={styles.quoteWatermark} aria-hidden="true">
                  “
                </div>

                <div className={styles.ratingRow}>
                  <div className={styles.stars} aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} size={15} fill="currentColor" />
                    ))}
                  </div>
                  {t.badge && (
                    <div className={styles.verifiedBadge}>
                      <span className={styles.verifiedDot} aria-hidden="true" />
                      <span>{t.badge}</span>
                    </div>
                  )}
                </div>

                <p className={styles.quoteText}>{t.quote}</p>

                <div className={styles.cardFooter}>
                  <div className={styles.monogramAvatar} aria-hidden="true">
                    {t.initials}
                  </div>
                  <div className={styles.authorMeta}>
                    <div className={styles.authorName}>{t.author}</div>
                    {t.procedure && <div className={styles.procedureTag}>{t.procedure}</div>}
                    {t.outcome && <div className={styles.outcomeLine}>{t.outcome}</div>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation Anchor Section for #contact */}
      <section
        id="contact"
        className={styles.consultationSection}
        aria-labelledby="consultation-heading"
      >
        <div className={styles.consultationPavilion}>
          <div className={styles.consultationGlow} aria-hidden="true" />
          <div className={`${styles.corner} ${styles.cornerTL}`} aria-hidden="true" />
          <div className={`${styles.corner} ${styles.cornerBR}`} aria-hidden="true" />

          <div className={styles.consultationContent}>
            <div className={styles.labelTag}>
              <Sparkles size={12} className={styles.labelIcon} aria-hidden="true" />
              <span>Tailored Consultation · GS Tower Peshawar</span>
            </div>

            <h2 id="consultation-heading" className={styles.headline}>
              Begin Your Bespoke <span className={styles.headlineAccent}>Smile Journey</span>
            </h2>

            <p className={styles.subheading} style={{ maxWidth: '680px' }}>
              Inspired by our documented clinical cases? Schedule a private clinical evaluation with
              Dr. Hassan Salman at ASH Aesthetics, 2nd Floor, GS Tower, Peshawar to formulate your
              customized aesthetic blueprint.
            </p>

            {/* 3 Trust Pillars */}
            <div className={styles.trustPillarsRow}>
              <div className={styles.trustPillarCard}>
                <div className={styles.pillarIconRow}>
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>Private Operatory Suite</span>
                </div>
                <p className={styles.pillarDesc}>
                  Dedicated, unhurried one-on-one clinical time with Dr. Hassan in our modern GS
                  Tower surgical operatory.
                </p>
              </div>

              <div className={styles.trustPillarCard}>
                <div className={styles.pillarIconRow}>
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Digital Aesthetic Blueprint</span>
                </div>
                <p className={styles.pillarDesc}>
                  Detailed 3D facial analysis and smile simulation so you visualize your outcome
                  before treatment begins.
                </p>
              </div>

              <div className={styles.trustPillarCard}>
                <div className={styles.pillarIconRow}>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Biomimetic Preservation</span>
                </div>
                <p className={styles.pillarDesc}>
                  Ultra-conservative micro-dentistry designed to preserve your natural tooth
                  structure with lifelong longevity.
                </p>
              </div>
            </div>

            {/* Action Row */}
            <div className={styles.actionBtnRow}>
              <Link to="/contact?category=Consultation" className={styles.primaryActionBtn}>
                <span>Book Formal Consultation</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>

              <a
                href={formatWhatsAppLink(
                  siteConfig.whatsapp,
                  'Hello Dr. Hassan, I reviewed your clinical cases in the gallery and would like to schedule a consultation at ASH Aesthetics GS Tower.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappActionBtn}
                aria-label="Direct WhatsApp inquiry with Dr. Hassan"
              >
                <MessageCircle size={14} aria-hidden="true" />
                <span>Direct WhatsApp Inquiry</span>
              </a>

              <a
                href={formatPhoneLink(siteConfig.phone)}
                className={styles.phoneActionBtn}
                aria-label={`Call clinic desk at ${siteConfig.phone}`}
              >
                <Phone size={13} aria-hidden="true" />
                <span>Desk: {siteConfig.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}
