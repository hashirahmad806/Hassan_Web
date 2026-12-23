import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import clinicPhoto from '@/assets/videos/contact_top.webp';
import treatmentPhoto from '@/assets/videos/treatment_loop.webp';
import { editHome } from '@/content/editFields';
import { useHomeContent } from '@/content/SiteContentProvider';
import { useVideoOfVisit } from '@/hooks/useVideoOfVisit';
import { useVideos, type VideoView } from '@/hooks/useVideos';
import { VideoCard } from './VideoCard';
import { VideoCover } from './VideoCover';

const MAX_OTHERS = 3;

/** Clean pictures for built-in videos whose usual cover has words where the title goes here. */
const largeCovers: Record<string, string> = { clinic: clinicPhoto, treatment: treatmentPhoto };

/**
 * The videos of the Gallery page: a different one is large on every visit, and up to three others
 * below it play in its place. It grows to its full width as the visitor scrolls to it. See VideoCard
 * for what is downloaded when.
 */
export function ClinicVideo() {
  const videos = useVideos()
    .filter(({ src, playerUrl }) => src || playerUrl)
    .map((video) => ({ ...video, cover: largeCovers[video.id] ?? video.cover }));
  return videos.length > 0 ? <VideoStage videos={videos} /> : null;
}

/** Separate, because the scroll effect needs the section to be on the page. */
function VideoStage({ videos }: { videos: VideoView[] }) {
  const { videoHeading, videoText } = useHomeContent();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const isSeen = useInView(sectionRef, { once: true });
  const shown = useVideoOfVisit(videos, isSeen).slice(0, MAX_OTHERS + 1);
  const [chosenId, setChosenId] = useState<string>();
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 0.25'],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);

  useEffect(() => {
    if (chosenId) cardRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [chosenId]);

  // A chosen video changes places with the large one, so the others stay where they are
  const chosen = Math.max(
    shown.findIndex(({ id }) => id === chosenId),
    0,
  );
  [shown[0], shown[chosen]] = [shown[chosen], shown[0]];
  const [video, ...others] = shown;

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden bg-sand py-16 text-charcoal-text md:py-28"
      aria-labelledby="video-heading"
    >
      <div className="container-main">
        <div className="mb-10 flex flex-col justify-between gap-5 md:mb-12 lg:flex-row lg:items-end">
          <h2
            id="video-heading"
            className="max-w-2xl text-balance font-headline-lg text-4xl leading-[1.12] md:text-5xl"
            {...editHome('videoHeading')}
          >
            {videoHeading}
          </h2>
          <div className="max-w-sm font-body-md text-base leading-relaxed text-on-surface-variant">
            <p {...editHome('videoText')}>{videoText}</p>
            <Link
              to="/gallery"
              className="group mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-gold-deep underline-offset-4 hover:underline"
            >
              See the gallery
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        <motion.div
          ref={cardRef}
          className="scroll-mt-24"
          style={reducedMotion ? undefined : { scale }}
        >
          <VideoCard key={video.id} video={video} isFeature startsPlaying={video.id === chosenId} />
        </motion.div>

        {others.length > 0 && (
          <ul aria-label="More videos" className="mt-6 grid gap-4 md:grid-cols-3 md:gap-6">
            {others.map((other) => (
              <li key={other.id}>
                <button
                  type="button"
                  onClick={() => setChosenId(other.id)}
                  aria-label={`Play video: ${other.title}`}
                  className="group flex w-full items-center gap-4 rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-deep"
                >
                  <span className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-xl bg-night lg:w-40">
                    <VideoCover
                      video={other}
                      className="absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-transform duration-500 motion-safe:group-hover:scale-105"
                    />
                    <span className="absolute bottom-2 left-2 flex h-9 w-9 items-center justify-center rounded-md bg-night/85 text-gold-accent transition-colors duration-200 group-hover:bg-gold-accent group-hover:text-night">
                      <Play size={15} fill="currentColor" className="ml-0.5" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="line-clamp-3 font-headline-md text-lg leading-snug underline-offset-4 group-hover:underline">
                    {other.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
