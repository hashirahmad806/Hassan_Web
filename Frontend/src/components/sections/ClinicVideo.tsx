import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { editHome } from '@/content/editFields';
import { useHomeContent } from '@/content/SiteContentProvider';
import { useVideos } from '@/hooks/useVideos';
import { VideoPlayer } from './VideoPlayer';

/** The newest Gallery video that can play on the website. Nothing is downloaded until it is pressed. */
export function ClinicVideo() {
  const { videoHeading, videoText } = useHomeContent();
  const { videos } = useVideos();
  const [isPlaying, setIsPlaying] = useState(false);
  const close = useCallback(() => setIsPlaying(false), []);

  const video = videos.find(({ src, playerUrl }) => src || playerUrl);
  if (!video) return null;

  return (
    <section
      className="bg-[#f3e8d9] py-16 text-charcoal-text md:py-28"
      aria-labelledby="video-heading"
    >
      <div className="container-main grid items-center gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <div>
          <h2
            id="video-heading"
            className="text-balance font-headline-lg text-4xl leading-[1.12] md:text-5xl"
            {...editHome('videoHeading')}
          >
            {videoHeading}
          </h2>
          <p
            className="mt-4 max-w-md font-body-md text-base leading-relaxed text-on-surface-variant md:text-lg"
            {...editHome('videoText')}
          >
            {videoText}
          </p>
          <Link
            to="/gallery"
            className="group mt-6 inline-flex min-h-11 items-center gap-2 font-body-md text-base font-semibold text-[#765d33] underline-offset-4 hover:underline"
          >
            See the gallery
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          className="group block w-full rounded-2xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span className="relative block aspect-video overflow-hidden rounded-2xl bg-surface-container-high">
            {video.cover && (
              <img
                src={video.cover}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
              />
            )}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#765d33] shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-transform duration-300 group-active:scale-95 motion-safe:group-hover:scale-110 md:h-20 md:w-20"
            >
              <Play size={26} fill="currentColor" className="ml-1" />
            </span>
          </span>
          <span className="mt-4 block font-headline-md text-lg md:text-xl">
            <span className="sr-only">Play video: </span>
            {video.title}
          </span>
        </button>
      </div>

      {isPlaying && <VideoPlayer video={video} onClose={close} />}
    </section>
  );
}
