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
export function VideoCard({ video, showTitle = true }: { video: VideoView; showTitle?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { amount: 0.4 });
  const isLarge = useMediaQuery('(min-width: 1024px)');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTall, setIsTall] = useState(video.isTall);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasPlaying = useRef(false);
  const preview = video.preview ?? video.src;

  // Back to the play button after closing, for people who use the keyboard
  useEffect(() => {
    if (wasPlaying.current && !isPlaying) buttonRef.current?.focus({ preventScroll: true });
    wasPlaying.current = isPlaying;
  }, [isPlaying]);

  return (
    <div>
      <div
        ref={ref}
        className={`group relative overflow-hidden rounded-2xl bg-night ${
          !isPlaying
            ? 'aspect-video'
            : isTall
              ? 'h-[min(82svh,720px)]'
              : 'aspect-[4/3] md:aspect-video'
        }`}
      >
        <VideoCover video={video} className="absolute inset-0 h-full w-full object-cover" />
        {preview && isLarge && isInView && !isPlaying && (
          <HeroVideo
            src={preview}
            poster={video.cover}
            maxSeconds={12}
            buttonClass="bottom-4 right-4"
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
            className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-accent"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-gold-deep shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-transform duration-300 group-active:scale-95 motion-safe:group-hover:scale-110 md:h-20 md:w-20">
              <Play size={26} fill="currentColor" className="ml-1" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      {showTitle && <p className="mt-4 font-headline-md text-lg md:text-xl">{video.title}</p>}
    </div>
  );
}
