import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Phone, Star } from 'lucide-react';
import { buttonVariants, EditHint, SectionHeading } from '@/components/ui';
import { editPage, itemPath } from '@/content/editFields';
import { useContact, useHomeContent, usePage } from '@/content/SiteContentProvider';
import { useSanityList } from '@/hooks/useSanityList';
import { urlForImage } from '@/lib/sanity/image';
import { editable } from '@/lib/sanity/dashboard';
import { galleryCasesQuery, testimonialsQuery } from '@/lib/sanity/queries';
import { fetchSanityGalleryCases, fetchSanityTestimonials } from '@/lib/sanity/services';
import type { GalleryCase, SanityTestimonial } from '@/lib/sanity/types';
import { useGalleryStore } from '@/store';
import { formatPhoneLink, formatWhatsAppLink } from '@/utils';
import { ClinicalExperiences } from './ClinicalExperiences';
import { PhotoStrip } from './PhotoStrip';
import doctorPhoto from '@/assets/images/real/dr_hassan_founder_real.jpg';

const edit = editPage('galleryPage');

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
  quote: string;
  rating: number;
  badge?: string;
  procedure?: string;
}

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
    quote: review.quote,
    rating: review.rating,
    badge: review.verifiedPatient ? 'Verified patient' : undefined,
    procedure: review.procedure,
  };
}

/** The cases with a filter, the videos, the reviews and the closing invitation. */
export function GalleryGrid() {
  const siteConfig = useContact();
  const content = usePage('galleryPage');
  const home = useHomeContent();
  const { activeCategory, setActiveCategory } = useGalleryStore();

  const sanityCases = useSanityList<GalleryCase>(fetchSanityGalleryCases, galleryCasesQuery).filter(
    isCompleteCase,
  );
  const sanityReviews = useSanityList<SanityTestimonial>(
    fetchSanityTestimonials,
    testimonialsQuery,
  ).filter(isCompleteReview);

  // Cases and reviews are only ever real ones, so both parts stay hidden until the first is added
  const cases = sanityCases.map(toCaseView);
  const reviews = sanityReviews.map(toReviewView);
  const categories = ['All Cases', ...new Set(cases.map((item) => item.category))];

  const selectedCategory = categories.includes(activeCategory) ? activeCategory : 'All Cases';
  const filtered =
    selectedCategory === 'All Cases'
      ? cases
      : cases.filter((item) => item.category === selectedCategory);

  return (
    <>
      <PhotoStrip
        label="More from the gallery"
        photos={content.heroPhotos}
        builtIn={[]}
        target={() => (cases.length > 0 ? '#cases' : '#clinical-experiences')}
        edit={(item) => edit(itemPath('heroPhotos', item, 'photo'))}
      />

      {cases.length > 0 ? (
        <section id="cases" className="bg-surface py-16 md:py-24">
          <div className="container-main">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              <SectionHeading
                label={content.casesLabel}
                heading={content.casesHeading}
                description={content.casesText}
                labelEdit={edit('casesLabel')}
                headingEdit={edit('casesHeading')}
                descriptionEdit={edit('casesText')}
              />
              <div className="self-end border-t-2 border-gold-accent pt-5">
                <h3
                  className="font-headline-md text-2xl text-charcoal-text"
                  {...edit('approachHeading')}
                >
                  {content.approachHeading}
                </h3>
                <p
                  className="mt-3 font-body-md text-base leading-relaxed text-on-surface-variant"
                  {...edit('approachText')}
                >
                  {content.approachText}
                </p>
              </div>
            </div>

            {categories.length > 2 && (
              <div
                role="group"
                aria-label="Choose a kind of treatment"
                className="mt-12 flex flex-wrap gap-2"
              >
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={selectedCategory === category}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-11 rounded border px-4 font-body-md text-base transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep ${
                      selectedCategory === category
                        ? 'border-gold-deep bg-gold-deep text-white'
                        : 'border-outline-variant text-on-surface hover:border-gold-deep'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-12 space-y-16 md:space-y-24"
              >
                {filtered.map((item, index) => (
                  <article
                    key={item.id}
                    {...editable(item.id, 'galleryCase', 'caseTitle')}
                    className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14"
                  >
                    <div
                      className={`grid gap-2 lg:col-span-7 ${index % 2 ? 'lg:order-2' : ''} ${
                        item.photos.length > 1 ? 'grid-cols-2' : ''
                      }`}
                    >
                      {item.photos.map((photo) => (
                        <figure key={photo.src}>
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            loading="lazy"
                            className={`w-full rounded object-cover ${
                              item.photos.length > 1 ? 'aspect-[4/5]' : 'aspect-[16/10]'
                            }`}
                          />
                          {photo.label && (
                            <figcaption className="mt-2 font-body-md text-base text-on-surface-variant">
                              {photo.label}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>

                    <div className="lg:col-span-5">
                      <p className="font-body-md text-base text-gold-deep">{item.category}</p>
                      <h3 className="mt-2 font-headline-lg text-[28px] leading-tight text-charcoal-text md:text-[34px]">
                        {item.title}
                      </h3>
                      <dl className="mt-6 space-y-4 font-body-md text-base leading-relaxed">
                        {item.details.map((detail) => (
                          <div key={detail.heading}>
                            <dt className="font-semibold text-charcoal-text">{detail.heading}</dt>
                            <dd className="mt-1 text-on-surface-variant">{detail.text}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="mt-7 flex flex-col gap-3 md:flex-row md:flex-wrap">
                        <Link
                          to={`/contact?case=${encodeURIComponent(item.reference)}&title=${encodeURIComponent(item.title)}&category=${encodeURIComponent(item.category)}`}
                          aria-label={`Book Consultation about ${item.title}`}
                          className={buttonVariants()}
                        >
                          Book Consultation
                        </Link>
                        <a
                          href={formatWhatsAppLink(
                            siteConfig.whatsapp,
                            `Hello Dr. Hassan, I saw "${item.title}" (${item.category}) in your gallery and would like to ask about a similar treatment.`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ask on WhatsApp about ${item.title}`}
                          className={buttonVariants({ variant: 'secondary' })}
                        >
                          <MessageCircle size={18} aria-hidden="true" />
                          Ask on WhatsApp
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      ) : (
        <EditHint>
          Before and after cases appear here. To add one, go to Home and press “Add a case”. Visitors do not
          see this box.
        </EditHint>
      )}

      <ClinicalExperiences />

      {/* Patient reviews, once there is a real one */}
      {reviews.length > 0 ? (
        <section className="bg-surface py-16 md:py-24" aria-labelledby="reviews-heading">
          <div className="container-main">
            <SectionHeading
              id="reviews-heading"
              label={content.reviewsLabel}
              heading={content.reviewsHeading}
              accent={content.reviewsHeadingAccent}
              description={content.reviewsText}
              labelEdit={edit('reviewsLabel')}
              headingEdit={edit('reviewsHeading')}
              accentEdit={edit('reviewsHeadingAccent')}
              descriptionEdit={edit('reviewsText')}
            />
            <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  {...editable(review.id, 'testimonial', 'patientName')}
                  className="border-t-2 border-gold-accent pt-5"
                >
                  <div
                    role="img"
                    aria-label={`${review.rating} out of 5 stars`}
                    className="flex gap-1 text-gold-deep"
                  >
                    {Array.from({ length: review.rating }, (_, star) => (
                      <Star key={star} size={18} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-4 font-body-md text-[17px] leading-relaxed text-on-surface">
                    {review.quote}
                  </p>
                  <p className="mt-5 font-body-md text-base font-semibold text-charcoal-text">
                    {review.author}
                  </p>
                  {[review.procedure, review.badge].filter(Boolean).map((line) => (
                    <p key={line} className="font-body-md text-base text-on-surface-variant">
                      {line}
                    </p>
                  ))}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <EditHint>
          Patient reviews appear here. To add one, go to Home and press “Add a review”. Visitors do
          not see this box.
        </EditHint>
      )}

      <section id="contact" className="bg-sand py-16 md:py-24" aria-labelledby="consultation-heading">
        <div className="container-main grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              id="consultation-heading"
              label={content.bannerLabel}
              heading={content.bannerHeading}
              accent={content.bannerHeadingAccent}
              description={content.bannerText}
              labelEdit={edit('bannerLabel')}
              headingEdit={edit('bannerHeading')}
              accentEdit={edit('bannerHeadingAccent')}
              descriptionEdit={edit('bannerText')}
            />
            <div className="mt-8 flex flex-col gap-3 md:flex-row md:flex-wrap">
              <Link to="/contact" className={buttonVariants()}>
                Book Consultation
              </Link>
              <a
                href={formatWhatsAppLink(siteConfig.whatsapp, siteConfig.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'secondary' })}
              >
                <MessageCircle size={18} aria-hidden="true" />
                Message on WhatsApp
              </a>
              <a
                href={formatPhoneLink(siteConfig.phone)}
                className={buttonVariants({ variant: 'link', className: 'md:px-2' })}
              >
                <Phone size={18} aria-hidden="true" />
                Call {siteConfig.phone}
              </a>
            </div>
            <ul className="mt-14 grid gap-10 md:grid-cols-2">
              {content.bannerPoints.map((point, index) => (
                <li key={point._key ?? index} className="border-t border-gold-deep/40 pt-5">
                  <h3
                    className="font-headline-md text-xl text-charcoal-text"
                    {...edit(itemPath('bannerPoints', point, 'title'))}
                  >
                    {point.title}
                  </h3>
                  <p
                    className="mt-2 font-body-md text-base leading-relaxed text-on-surface-variant"
                    {...edit(itemPath('bannerPoints', point, 'description'))}
                  >
                    {point.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <img
            src={
              home.heroPhoto
                ? urlForImage(home.heroPhoto).width(900).height(1080).fit('crop').url()
                : doctorPhoto
            }
            alt={home.heroPhoto?.alt || 'Dr. Hassan in his clinic'}
            loading="lazy"
            className="aspect-[5/6] w-full rounded-2xl object-cover object-[60%_30%] lg:col-span-5"
          />
        </div>
      </section>
    </>
  );
}
