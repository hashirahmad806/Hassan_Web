import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const STORAGE_KEY = 'backgroundVideo';

const wasPaused = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'paused';
  } catch {
    return false;
  }
};

/**
 * A silent video behind the top of a page. It also plays when the computer has animations turned
 * off, as the owner asked, so the pause button must stay. The choice is kept for the next pages.
 */
export function HeroVideo({
  src,
  poster,
  buttonClass = 'right-6 top-24',
  maxSeconds,
  className = '',
}: {
  src: string;
  poster?: string;
  /** Where the pause button goes. */
  buttonClass?: string;
  /** Starts again after this time, so a long video is not downloaded in full. */
  maxSeconds?: number;
  /** Extra classes for the video, such as which part to keep when it is cut. */
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [isPaused, setIsPaused] = useState(wasPaused);

  useEffect(() => {
    if (isPaused) ref.current?.pause();
    // Browsers may refuse to play, for example to save power. The photo stays in that case.
    else ref.current?.play()?.catch(() => {});
  }, [isPaused]);

  const toggle = () => {
    setIsPaused(!isPaused);
    try {
      localStorage.setItem(STORAGE_KEY, isPaused ? 'playing' : 'paused');
    } catch {
      // Private browsing: the choice lasts for this page only
    }
  };

  const Icon = isPaused ? Play : Pause;

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        loop
        muted
        playsInline
        aria-hidden="true"
        tabIndex={-1}
        onTimeUpdate={({ currentTarget }) => {
          if (maxSeconds && currentTarget.currentTime > maxSeconds) currentTarget.currentTime = 0;
        }}
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={isPaused ? 'Play background video' : 'Pause background video'}
        className={`absolute z-20 flex h-11 w-11 items-center justify-center rounded-full border border-cream/40 bg-night/60 text-cream transition-colors hover:border-gold-accent hover:text-gold-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-accent ${buttonClass}`}
      >
        <Icon size={16} aria-hidden="true" />
      </button>
    </>
  );
}
