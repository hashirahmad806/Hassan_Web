import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { formatArticleDate, journalTopicLabel } from '@/content/journalTopics';
import { editPage } from '@/content/editFields';
import { PageHero } from '@/components/sections/PageHero';
import { buttonVariants } from '@/components/ui';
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
        <PageHero
          label={{ text: content.label, edit: edit('label') }}
          heading={{ text: content.heading, edit: edit('heading') }}
          accent={{ text: content.headingAccent, edit: edit('headingAccent') }}
          text={{ text: content.text, edit: edit('text') }}
        >
          {topics.length > 1 && (
            <div
              role="group"
              aria-label="Filter articles by topic"
              className="mt-10 flex flex-wrap gap-2"
            >
              {['all', ...topics].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  aria-pressed={activeTopic === topic}
                  onClick={() => setActiveTopic(topic)}
                  className={`min-h-11 rounded border px-4 font-body-md text-base transition-colors ${
                    activeTopic === topic
                      ? 'border-gold-accent bg-gold-accent text-night'
                      : 'border-cream/40 text-cream hover:border-gold-accent'
                  }`}
                >
                  {topic === 'all' ? 'All articles' : journalTopicLabel(topic)}
                </button>
              ))}
            </div>
          )}
        </PageHero>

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
                  className={buttonVariants()}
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
                        <span className="font-body-md text-sm font-bold text-primary">
                          {journalTopicLabel(post.category)}
                        </span>
                        <span className="shrink-0 font-body-md text-sm text-on-surface-variant">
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

                    <div className="flex items-center justify-between border-t border-outline-variant/20 pt-4 text-sm text-on-surface-variant">
                      <span className="flex items-center gap-1.5 font-body-md text-sm">
                        <Calendar size={12} className="text-gold-deep" aria-hidden="true" />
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
