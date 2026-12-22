import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { ArticleBody } from '@/components/journal/ArticleBody';
import { useLenis } from '@/hooks';
import { formatArticleDate, journalTopicLabel } from '@/content/journalTopics';
import { urlForImage } from '@/lib/sanity/image';
import { editable, onDashboardEdit } from '@/lib/sanity/dashboard';
import { postBySlugQuery } from '@/lib/sanity/queries';
import { fetchSanityPostBySlug } from '@/lib/sanity/services';
import type { PostWithBody } from '@/lib/sanity/types';

type LoadState = 'loading' | 'ready' | 'error';

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-16 text-center">
      <h1 className="mb-4 font-headline-md text-3xl text-charcoal-text">{title}</h1>
      <div className="font-body-md text-on-surface-variant">{children}</div>
    </div>
  );
}

export default function ArticlePage() {
  const { slug = '' } = useParams();
  const [post, setPost] = useState<PostWithBody | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [attempt, setAttempt] = useState(0);
  const { lenis } = useLenis();

  // Articles are opened from further down the journal, so start each one at the top
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [slug, lenis]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  useEffect(() => {
    let isCurrent = true;
    setLoadState('loading');
    fetchSanityPostBySlug(slug).then((result) => {
      if (!isCurrent) return;
      setPost(result.data);
      setLoadState(result.success ? 'ready' : 'error');
    });
    const stopLive = onDashboardEdit<PostWithBody>(postBySlugQuery, { slug }, (data) => {
      setPost(data);
      setLoadState('ready');
    });
    return () => {
      isCurrent = false;
      stopLive();
    };
  }, [slug, attempt]);

  useEffect(() => {
    if (!post) return undefined;
    const previousTitle = document.title;
    document.title = `${post.title} | Dr. Hassan`;
    return () => {
      document.title = previousTitle;
    };
  }, [post]);

  return (
    <PageWrapper>
      <Header />
      <main className="min-h-screen bg-background pb-24 pt-36 md:pt-44">
        <div className="container-main">
          <div className="mx-auto max-w-3xl">
            <Link
              to="/journal"
              className="mb-10 inline-flex items-center gap-2 font-button text-sm text-primary hover:underline"
            >
              <ArrowLeft size={15} aria-hidden="true" /> All articles
            </Link>

            {loadState === 'loading' && (
              <p role="status" className="py-16 text-center font-body-md text-on-surface-variant">
                Loading article…
              </p>
            )}

            {loadState === 'error' && (
              <Message title="Article could not be loaded">
                <p className="mb-6">Check your internet connection, then try again.</p>
                <button
                  type="button"
                  onClick={retry}
                  className="rounded-full bg-primary px-7 py-3 font-button text-sm text-on-primary transition-colors hover:bg-gold-accent hover:text-on-surface"
                >
                  Try again
                </button>
              </Message>
            )}

            {loadState === 'ready' && !post && (
              <Message title="Article not found">
                <p>It may have been moved or removed.</p>
              </Message>
            )}

            {loadState === 'ready' && post && (
              <article>
                <header className="mb-10">
                  <p className="mb-4 font-label-caps text-xs uppercase tracking-widest text-primary">
                    {journalTopicLabel(post.category)}
                  </p>
                  <h1
                    className="mb-6 break-words font-display-lg text-4xl leading-tight text-charcoal-text md:text-5xl"
                    {...editable(post._id, 'post', 'title')}
                  >
                    {post.title}
                  </h1>
                  <p
                    className="mb-6 font-body-lg text-xl leading-relaxed text-on-surface-variant"
                    {...editable(post._id, 'post', 'excerpt')}
                  >
                    {post.excerpt}
                  </p>
                  <p className="font-body-md text-sm text-on-surface-variant">
                    {post.author?.name ?? 'Dr. Hassan'} · {formatArticleDate(post.publishedAt)} ·{' '}
                    {post.readTimeMinutes ?? 1} min read
                  </p>
                </header>

                {post.coverImage?.asset && (
                  <img
                    {...editable(post._id, 'post', 'coverImage')}
                    src={urlForImage(post.coverImage).width(1536).height(864).fit('crop').url()}
                    alt={post.coverImage.alt ?? ''}
                    width={1536}
                    height={864}
                    className="mb-12 aspect-video w-full rounded-2xl object-cover"
                  />
                )}

                {post.body && (
                  <div {...editable(post._id, 'post', 'body')}>
                    <ArticleBody value={post.body} />
                  </div>
                )}

                <div className="mt-16 rounded-2xl bg-[#0f0d0b] p-8 text-center text-[#f0e8d8]">
                  <h2 className="mb-5 font-headline-md text-2xl">
                    Have a question about your teeth?
                  </h2>
                  <Link
                    to="/contact"
                    className="inline-block rounded-full bg-[#D0B892] px-7 py-3 font-button text-sm font-semibold text-[#0f0d0b] transition-colors hover:bg-[#e0caa4]"
                  >
                    Book an appointment
                  </Link>
                </div>
              </article>
            )}
          </div>
        </div>
      </main>
      <Footer hidePreFooter />
      <MobileStickyActions />
    </PageWrapper>
  );
}
