import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { Play } from 'lucide-react';
import { useMediaQuery } from '@/hooks';
import type { VideoView } from '@/hooks/useVideos';
import { HeroVideo } from './HeroVideo';
import { InlinePlayer } from './InlinePlayer';
import { VideoCover } from './VideoCover';

/**
 * A wide video cover that plays in place. On large screens a silent preview plays while the
 * cover is in view; phones only download the video when it is pressed.
 */
export function VideoCard({
  video,
  showTitle = true,
  isFeature = false,
  startsPlaying = false,
}: {
  video: VideoView;
  showTitle?: boolean;
  /** For a video across the whole page: the title and a labelled button are on the picture. */
  isFeature?: boolean;
  /** For a video the visitor has just chosen. */
  startsPlaying?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { amount: 0.4 });
  const isLarge = useMediaQuery('(min-width: 1024px)');
  const [isPlaying, setIsPlaying] = useState(startsPlaying);
  const [isTall, setIsTall] = useState(video.isTall);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasPlaying = useRef(false);
  // An upright video would lose most of its picture here, so it stands on the right as a photo
  const standsUpright = isFeature && video.isTall;
  const preview = standsUpright ? undefined : (video.preview ?? video.src);

  // Back to the play button after closing, for people who use the keyboard
  useEffect(() => {
    if (wasPlaying.current && !isPlaying) buttonRef.current?.focus({ preventScroll: true });
    wasPlaying.current = isPlaying;
  }, [isPlaying]);

  return (
    <div>
      <div
        ref={ref}
        className={`group relative w-full overflow-hidden rounded-2xl bg-night ${
          !isPlaying
            ? isFeature
              ? 'aspect-[4/5] md:aspect-video lg:aspect-[2/1] lg:max-h-[calc(100svh-15rem)] lg:min-h-[440px]'
              : 'aspect-video'
            : isTall
              ? 'h-[min(82svh,720px)]'
              : 'aspect-[4/3] md:aspect-video'
        }`}
      >
        <VideoCover
          video={video}
          className={`absolute inset-0 h-full w-full object-cover ${
            standsUpright
              ? 'md:scale-125 md:blur-3xl md:brightness-[0.4]'
              : isFeature
                ? `md:object-[50%_25%] ${video.id === 'clinic' ? 'object-[74%_50%]' : ''}`
                : ''
          }`}
        />
        {standsUpright && !isPlaying && (
          <VideoCover
            video={video}
            className="pointer-events-none absolute inset-y-0 right-[12%] z-[11] hidden aspect-[9/16] h-full object-cover md:block"
          />
        )}
        {preview && isLarge && isInView && !isPlaying && (
          <HeroVideo
            src={preview}
            poster={video.cover}
            maxSeconds={12}
            className={isFeature ? 'object-[50%_25%]' : ''}
            buttonClass={isFeature ? 'right-6 top-6' : 'bottom-4 right-4'}
          />
        )}
        {isPlaying ? (
          <InlinePlayer video={video} onClose={() => setIsPlaying(false)} onShape={setIsTall} />
        ) : (
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label={`Play video: ${video.title}`}
            className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-accent"
          >
            {isFeature ? (
              <span
                className={`absolute inset-x-0 bottom-0 flex flex-col items-start gap-5 bg-gradient-to-t from-night/95 to-transparent px-6 pb-6 text-cream md:px-10 md:pb-10 md:pt-44 ${
                  standsUpright ? 'pt-16' : 'via-night/65 pt-32'
                }`}
              >
                <span
                  className={`text-balance pb-1 font-headline-md text-2xl leading-tight md:text-4xl ${
                    standsUpright
                      ? 'hidden md:line-clamp-4 md:max-w-[42%]'
                      : 'line-clamp-4 max-w-xl'
                  }`}
                >
                  {video.title}
                </span>
                <span className="inline-flex min-h-[52px] items-center gap-3 rounded-lg bg-gold-accent py-2 pl-2 pr-6 font-body-md text-base font-semibold text-night transition-colors duration-200 group-hover:bg-gold-light">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-night text-gold-accent">
                    <Play size={18} fill="currentColor" className="ml-0.5" aria-hidden="true" />
                  </span>
                  Watch the video
                </span>
              </span>
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-gold-deep shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-transform duration-300 group-active:scale-95 motion-safe:group-hover:scale-110 md:h-20 md:w-20">
                <Play size={26} fill="currentColor" className="ml-1" aria-hidden="true" />
              </span>
            )}
          </button>
        )}
      </div>
      {/* Upright videos often have words on their picture, so on a phone the title goes below it */}
      {standsUpright && !isPlaying && (
        <p className="mt-4 font-headline-md text-xl leading-snug md:hidden">{video.title}</p>
      )}
      {showTitle && !isFeature && (
        <p className="mt-4 font-headline-md text-lg md:text-xl">{video.title}</p>
      )}
    </div>
  );
}
