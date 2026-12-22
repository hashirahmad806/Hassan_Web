import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { formatArticleDate, journalTopicLabel } from '@/content/journalTopics';
import { editPage } from '@/content/editFields';
import { usePage } from '@/content/SiteContentProvider';
import { urlForImage } from '@/lib/sanity/image';
import { editable, onDashboardEdit } from '@/lib/sanity/dashboard';
import { postsQuery } from '@/lib/sanity/queries';
import { fetchSanityPosts } from '@/lib/sanity/services';
import type { Post } from '@/lib/sanity/types';

type LoadState = 'loading' | 'ready' | 'error';

const edit = editPage('journalPage');

export default function JournalPage() {
  const content = usePage('journalPage');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [activeTopic, setActiveTopic] = useState('all');

  const loadPosts = useCallback(async () => {
    setLoadState('loading');
    const result = await fetchSanityPosts();
    setPosts(result.data);
    setLoadState(result.success ? 'ready' : 'error');
  }, []);

  useEffect(() => {
    loadPosts();
    return onDashboardEdit<Post[]>(postsQuery, {}, (data) => {
      // Leave out articles that are still being filled in
      setPosts((data ?? []).filter((post) => post.title && post.category && post.slug?.current));
      setLoadState('ready');
    });
  }, [loadPosts]);

  // Only offer topics that have at least one article
  const topics = [...new Set(posts.map((post) => post.category))];
  const visiblePosts =
    activeTopic === 'all' ? posts : posts.filter((post) => post.category === activeTopic);

  return (
    <PageWrapper>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Luxury Obsidian Hero */}
        <section className="relative overflow-hidden bg-[#0f0d0b] pb-20 pt-36 text-center text-[#f0e8d8] md:pb-28 md:pt-44">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                'radial-gradient(ellipse 65% 55% at 50% 30%, rgba(208, 184, 146, 0.15) 0%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          <div className="container-main relative z-10 mx-auto max-w-4xl">
            <span
              className="mb-4 inline-block font-label-caps text-xs uppercase tracking-[0.24em] text-[#D0B892]"
              {...edit('label')}
            >
              {content.label}
            </span>
            <h1 className="mb-6 font-display-lg text-4xl font-semibold tracking-tight text-[#f0e8d8] md:text-6xl">
              <span {...edit('heading')}>{content.heading}</span>{' '}
              <span className="italic text-[#D0B892]" {...edit('headingAccent')}>
                {content.headingAccent}
              </span>
            </h1>
            <p
              className="mx-auto max-w-2xl font-body-md text-base leading-relaxed text-[#f0e8d8]/70 md:text-lg"
              {...edit('text')}
            >
              {content.text}
            </p>

            {topics.length > 1 && (
              <div
                role="group"
                aria-label="Filter articles by topic"
                className="mt-12 flex flex-wrap items-center justify-center gap-2 border-b border-[#D0B892]/20 pb-4"
              >
                {['all', ...topics].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={activeTopic === topic}
                    onClick={() => setActiveTopic(topic)}
                    className={`relative rounded-full px-5 py-2 font-button text-xs font-semibold tracking-wider transition-all duration-300 ${
                      activeTopic === topic
                        ? 'bg-[#D0B892] text-[#0f0d0b] shadow-[0_0_20px_rgba(208,184,146,0.3)]'
                        : 'text-[#f0e8d8]/65 hover:text-[#D0B892]'
                    }`}
                  >
                    {topic === 'all' ? 'All Articles' : journalTopicLabel(topic)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section
          className="section-padding bg-surface"
          aria-live="polite"
          aria-busy={loadState === 'loading'}
        >
          <div className="container-main">
            {loadState === 'loading' && (
              <p className="py-16 text-center font-body-md text-on-surface-variant">
                Loading articles…
              </p>
            )}

            {loadState === 'error' && (
              <div className="py-16 text-center">
                <h2 className="mb-3 font-headline-md text-2xl text-charcoal-text">
                  Articles could not be loaded
                </h2>
                <p className="mb-6 font-body-md text-on-surface-variant">
                  Check your internet connection, then try again.
                </p>
                <button
                  type="button"
                  onClick={loadPosts}
                  className="rounded-full bg-primary px-7 py-3 font-button text-sm text-on-primary transition-colors hover:bg-gold-accent hover:text-on-surface"
                >
                  Try again
                </button>
              </div>
            )}

            {loadState === 'ready' && posts.length === 0 && (
              <div className="py-16 text-center">
                <h2 className="mb-3 font-headline-md text-2xl text-charcoal-text">
                  New articles coming soon
                </h2>
                <p className="font-body-md text-on-surface-variant">
                  Have a question now?{' '}
                  <Link
                    to="/contact"
                    className="font-semibold text-primary underline underline-offset-4"
                  >
                    Contact the clinic
                  </Link>
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {visiblePosts.map((post) => (
                <article
                  key={post._id}
                  {...editable(post._id, 'post', 'title')}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-outline-variant/30 bg-surface-container-lowest transition-all duration-300 focus-within:border-gold-accent hover:-translate-y-1 hover:border-gold-accent/50 hover:shadow-[0_12px_36px_rgba(208,184,146,0.14)]"
                >
                  {post.coverImage?.asset && (
                    <img
                      src={urlForImage(post.coverImage).width(800).height(500).fit('crop').url()}
                      alt={post.coverImage.alt ?? ''}
                      width={800}
                      height={500}
                      loading="lazy"
                      className="aspect-[8/5] w-full object-cover"
                    />
                  )}

                  <div className="flex flex-1 flex-col justify-between p-8">
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-4">
                        <span className="font-label-caps text-[10px] font-bold uppercase tracking-widest text-primary">
                          {journalTopicLabel(post.category)}
                        </span>
                        <span className="shrink-0 font-body-md text-xs text-on-surface-variant">
                          {post.readTimeMinutes ?? 1} min read
                        </span>
                      </div>

                      <h2 className="mb-3 font-headline-md text-xl text-charcoal-text transition-colors group-hover:text-primary">
                        {/* The stretched link makes the whole card clickable */}
                        <Link
                          to={`/journal/${post.slug.current}`}
                          className="after:absolute after:inset-0"
                        >
                          {post.title}
                        </Link>
                      </h2>

                      <p className="mb-6 font-body-md text-sm leading-relaxed text-on-surface-variant">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-outline-variant/20 pt-4 text-xs text-on-surface-variant">
                      <span className="flex items-center gap-1.5 font-label-caps text-[11px]">
                        <Calendar size={12} className="text-gold-accent" aria-hidden="true" />
                        {formatArticleDate(post.publishedAt)}
                      </span>
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center gap-1 font-semibold text-primary transition-transform duration-300 group-hover:translate-x-1"
                      >
                        Read article <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer hidePreFooter />
      <MobileStickyActions />
    </PageWrapper>
  );
}
