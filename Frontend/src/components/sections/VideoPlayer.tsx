import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MessageCircle, X } from 'lucide-react';
import { useContact } from '@/content/SiteContentProvider';
import { formatWhatsAppLink } from '@/utils';
import type { VideoView } from '@/hooks/useVideos';
import styles from './ClinicalExperiences.module.css';

/** Plays one video over the page. Nothing from the platform is loaded before this opens. */
export function VideoPlayer({ video, onClose }: { video: VideoView; onClose: () => void }) {
  const { whatsapp } = useContact();
  const [isTall, setIsTall] = useState(video.isTall);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const items = dialogRef.current?.querySelectorAll<HTMLElement>('a, button, video, iframe');
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || current === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <div className={styles.overlay} data-lenis-prevent>
      {/* Clicking beside the video closes it. The keyboard has Escape and the close button. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className={styles.backdrop}
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        tabIndex={-1}
        className={`${styles.player} ${isTall ? styles.playerTall : ''}`}
      >
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close video"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className={styles.screen}>
          {video.src ? (
            // The clinic's videos come without caption files
            // eslint-disable-next-line jsx-a11y/media-has-caption
            <video
              src={video.src}
              poster={video.cover}
              controls
              autoPlay
              playsInline
              onLoadedMetadata={({ currentTarget: { videoWidth, videoHeight } }) =>
                setIsTall(videoHeight > videoWidth)
              }
            />
          ) : (
            <iframe
              src={video.playerUrl}
              title={`${video.platform} video: ${video.title}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
        </div>

        <div className={styles.details}>
          {video.platform && <p className={styles.platform}>{video.platform}</p>}
          <h3 className={styles.detailsTitle}>{video.title}</h3>
          {video.description && <p className={styles.detailsText}>{video.description}</p>}
          <div className={styles.actions}>
            <Link
              to={`/contact?case=${encodeURIComponent(video.title)}&category=Clinical%20Experience`}
              className={styles.primaryBtn}
              onClick={onClose}
            >
              <span>Book Consultation</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <a
              href={formatWhatsAppLink(
                whatsapp,
                `Hello Dr. Hassan, I watched your video "${video.title}" on your website and would like to book a consultation.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.quietLink}
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>Ask on WhatsApp</span>
            </a>
            {video.url && (
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.quietLink}
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span>Open on {video.platform}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
