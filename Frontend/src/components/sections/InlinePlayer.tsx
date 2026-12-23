import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Maximize, Minimize, X } from 'lucide-react';
import type { VideoView } from '@/hooks/useVideos';
import styles from './InlinePlayer.module.css';

/** iPhones can only show a video element, not other parts of a page, in full screen. */
type PhoneVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/**
 * Plays a video in the place of its cover. A double-click or the button opens it in full screen.
 * The parent needs a position; nothing from the platform is loaded before this is shown.
 */
export function InlinePlayer({
  video,
  onClose,
  onShape,
}: {
  video: VideoView;
  onClose: () => void;
  /** Reports whether an uploaded video turns out to be upright. */
  onShape?: (isTall: boolean) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<PhoneVideo>(null);
  const [isFull, setIsFull] = useState(false);

  useEffect(() => {
    frameRef.current?.focus({ preventScroll: true });
    const update = () => setIsFull(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (frameRef.current?.requestFullscreen)
      void frameRef.current.requestFullscreen().catch(() => {});
    else videoRef.current?.webkitEnterFullscreen?.();
  };
  const onDoubleClick = (event: MouseEvent) => {
    if ((event.target as Element).closest('button')) return;
    event.preventDefault();
    toggleFull();
  };
  const canFill = document.fullscreenEnabled || Boolean(video.src);

  return (
    // A double-click is an extra: the full screen button does the same for the keyboard
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={frameRef}
      role="group"
      aria-label={`Video: ${video.title}`}
      tabIndex={-1}
      className={styles.frame}
      onDoubleClick={onDoubleClick}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !document.fullscreenElement) onClose();
      }}
    >
      {video.cover && <img src={video.cover} alt="" className={styles.backdrop} />}
      {video.src ? (
        // The clinic's videos come without caption files
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          ref={videoRef}
          src={video.src}
          poster={video.cover}
          controls
          controlsList={document.fullscreenEnabled ? 'nofullscreen' : undefined}
          autoPlay
          playsInline
          className={styles.screen}
          onLoadedMetadata={({ currentTarget: { videoWidth, videoHeight } }) =>
            onShape?.(videoHeight > videoWidth)
          }
        />
      ) : (
        <iframe
          src={video.playerUrl}
          title={`${video.platform} video: ${video.title}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          // Instagram's player is a little taller than its video and would show a scrollbar
          scrolling={video.platform === 'Instagram' ? 'no' : undefined}
          className={`${styles.screen} ${video.isTall ? styles.tallEmbed : ''}`}
        />
      )}
      <div className={styles.buttons}>
        {canFill && (
          <button
            type="button"
            className={styles.button}
            onClick={toggleFull}
            aria-label={isFull ? 'Leave full screen' : 'Full screen'}
          >
            {isFull ? (
              <Minimize size={18} aria-hidden="true" />
            ) : (
              <Maximize size={18} aria-hidden="true" />
            )}
          </button>
        )}
        {!isFull && (
          <button
            type="button"
            className={styles.button}
            onClick={onClose}
            aria-label="Close video"
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
