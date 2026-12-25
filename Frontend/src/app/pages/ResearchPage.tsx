import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Skeleton } from 'boneyard-js/react';
import { ArrowRight, ArrowUpRight, GraduationCap } from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { PublicationList } from '@/components/research/PublicationList';
import { PageHero } from '@/components/sections/PageHero';
import { buttonVariants, EditHint } from '@/components/ui';
import { editPage } from '@/content/editFields';
import { formatArticleDate } from '@/content/journalTopics';
import { usePage } from '@/content/SiteContentProvider';
import { useResearch } from '@/hooks/useResearch';
import { linkLabel, type Award, type ResearchPost } from '@/lib/research';
import { editable, type EditAttribute } from '@/lib/sanity/dashboard';
import { urlForImage } from '@/lib/sanity/image';

const edit = editPage('researchPage');

function PageSection({
  id,
  heading,
  headingEdit,
  children,
}: {
  id: string;
  heading: string;
  headingEdit: EditAttribute;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="container-main scroll-mt-28 py-12 md:py-16"
    >
      <h2
        id={`${id}-heading`}
        className="mb-8 font-display-lg text-3xl text-primary md:text-4xl"
        {...headingEdit}
      >
        {heading}
      </h2>
      {children}
    </section>
  );
}

function PostCard({ post }: { post: ResearchPost }) {
  return (
    <li
      className="flex flex-col overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest"
      {...editable(post._id, 'researchPost', 'title')}
    >
      {post.image?.asset && (
        <img
          src={urlForImage(post.image).width(800).height(450).fit('crop').url()}
          alt={post.image.alt ?? ''}
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col gap-3 p-6">
        {(post.kind || post.date) && (
          <p className="font-body-md text-sm text-on-surface-variant">
            {post.kind}
            {post.kind && post.date && ' · '}
            {post.date && <time dateTime={post.date}>{formatArticleDate(post.date)}</time>}
          </p>
        )}
        <h3 className="text-pretty font-display-lg text-xl leading-snug text-on-surface">
          {post.title}
        </h3>
        {post.text && (
          <p className="whitespace-pre-line font-body-md text-sm leading-relaxed text-on-surface-variant">
            {post.text}
          </p>
        )}
        <a
          href={post.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex min-h-11 items-center gap-1.5 font-body-md text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {linkLabel(post.link)}
          <ArrowUpRight size={15} aria-hidden="true" />
          <span className="sr-only">: {post.title} (opens in a new tab)</span>
        </a>
      </div>
    </li>
  );
}

function AwardItem({ award }: { award: Award }) {
  const certificate = award.certificate?.asset ? award.certificate : null;
  return (
    <li
      className="flex gap-5 border-t border-outline-variant/50 py-6"
      {...editable(award._id, 'academicHonor', 'title')}
    >
      {certificate && (
        <a
          href={urlForImage(certificate).width(1600).url()}
          target="_blank"
          rel="noopener noreferrer"
          className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-outline-variant/50"
        >
          <img
            src={urlForImage(certificate).width(240).height(240).fit('crop').url()}
            alt={certificate.alt || `Certificate: ${award.title}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </a>
      )}
      <div className="space-y-1.5">
        <h3 className="font-display-lg text-xl leading-snug text-on-surface">{award.title}</h3>
        <p className="font-body-md text-sm text-primary">
          {[award.institution, award.year].filter(Boolean).join(' · ')}
        </p>
        {award.text && (
          <p className="font-body-md text-sm leading-relaxed text-on-surface-variant">
            {award.text}
          </p>
        )}
      </div>
    </li>
  );
}

/** The doctor's publications, posts and awards, all added by him in the dashboard. */
export default function ResearchPage() {
  const content = usePage('researchPage');
  const research = useResearch();
  const { papers = [], posts = [], awards = [] } = research ?? {};

  const contents = [
    { id: 'publications', count: papers.length, one: 'publication', many: 'publications' },
    { id: 'posts', count: posts.length, one: 'post', many: 'posts' },
    { id: 'awards', count: awards.length, one: 'award', many: 'awards' },
  ].filter(({ count }) => count > 0);

  return (
    <Skeleton name="research" loading={false}>
      <PageWrapper>
        <Header />
        <main className="min-h-screen bg-background pb-20">
          <PageHero
            label={{ text: content.label, edit: edit('label') }}
            heading={{ text: content.heading, edit: edit('heading') }}
            text={{ text: content.text, edit: edit('text') }}
          >
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <a
                href={content.scholarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-gold-accent/60 px-6 font-body-md text-base font-medium text-cream transition-colors hover:border-gold-accent hover:bg-gold-accent hover:text-night"
                {...edit('scholarUrl')}
              >
                <GraduationCap size={18} aria-hidden="true" />
                View Google Scholar profile
                <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {contents.length > 0 && (
                <nav aria-label="On this page" className="flex flex-wrap gap-x-8">
                  {contents.map(({ id, count, one, many }) => (
                    <a
                      key={id}
                      href={`#${id}`}
                      className="inline-flex min-h-11 items-center font-body-md text-base text-gold-accent underline underline-offset-4 hover:text-cream"
                    >
                      {count} {count === 1 ? one : many}
                    </a>
                  ))}
                </nav>
              )}
            </div>
          </PageHero>

          <PageSection
            id="publications"
            heading={content.publicationsHeading}
            headingEdit={edit('publicationsHeading')}
          >
            {!research && (
              <p role="status" className="min-h-[50vh] font-body-md text-on-surface-variant">
                Loading publications…
              </p>
            )}
            {research && papers.length === 0 && (
              <p className="border-t border-outline-variant/50 py-10 font-body-md text-on-surface-variant">
                No publications yet. Please check back soon.
              </p>
            )}
            {papers.length > 0 && (
              <PublicationList papers={papers} doctorName={content.authorName} />
            )}
          </PageSection>

          {posts.length > 0 && (
            <PageSection
              id="posts"
              heading={content.postsHeading}
              headingEdit={edit('postsHeading')}
            >
              <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </ul>
            </PageSection>
          )}
          {research && posts.length === 0 && (
            <EditHint>
              Posts, talks and news appear here. To add one, open Home and press Add a link.
            </EditHint>
          )}

          {awards.length > 0 && (
            <PageSection
              id="awards"
              heading={content.awardsHeading}
              headingEdit={edit('awardsHeading')}
            >
              <ul className="grid gap-x-12 md:grid-cols-2">
                {awards.map((award) => (
                  <AwardItem key={award._id} award={award} />
                ))}
              </ul>
            </PageSection>
          )}
          {research && awards.length === 0 && (
            <EditHint>
              Degrees and awards appear here. To add one, open Home and press Add an award.
            </EditHint>
          )}

          <section className="container-main py-12">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-surface-container-high p-8 md:flex-row md:items-center md:p-12">
              <div className="max-w-xl space-y-2">
                <h2
                  className="font-display-lg text-2xl text-primary md:text-3xl"
                  {...edit('contactHeading')}
                >
                  {content.contactHeading}
                </h2>
                <p className="font-body-md text-on-surface-variant" {...edit('contactText')}>
                  {content.contactText}
                </p>
              </div>
              <Link to="/contact" className={buttonVariants({ className: 'shrink-0' })}>
                <span {...edit('contactButton')}>{content.contactButton}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </main>
        <MobileStickyActions />
        <Footer />
      </PageWrapper>
    </Skeleton>
  );
}
