import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, MessageCircle, Play } from 'lucide-react';
import { buttonVariants } from '@/components/ui';
import { editPage } from '@/content/editFields';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { useMediaQuery } from '@/hooks';
import { useVideos, type VideoView } from '@/hooks/useVideos';
import { formatWhatsAppLink } from '@/utils';
import { editable } from '@/lib/sanity/dashboard';
import { InlinePlayer } from './InlinePlayer';
import { VideoCover } from './VideoCover';
import styles from './ClinicalExperiences.module.css';

const edit = editPage('galleryPage');
const firstCount = 6;

/** Three covers fit side by side. Four are shown as two and two, so none is left alone. */
function toRows(videos: VideoView[]): VideoView[][] {
  const perRow = videos.length === 4 ? 2 : 3;
  const rows: VideoView[][] = [];
  for (let i = 0; i < videos.length; i += perRow) rows.push(videos.slice(i, i + perRow));
  return rows;
}

/** The words of the video that is playing, which its player covers, and ways to ask about it. */
function Details({ video, whatsapp }: { video: VideoView; whatsapp: string }) {
  return (
    <div className={styles.details}>
      <div>
        <h3 className={styles.detailsTitle}>{video.title}</h3>
        {video.description && <p className={styles.detailsText}>{video.description}</p>}
      </div>
      <div className={styles.actions}>
        <Link
          to={`/contact?case=${encodeURIComponent(video.title)}&category=Clinical%20Experience`}
          className={buttonVariants({ variant: 'gold' })}
        >
          Book Consultation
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
  );
}

function VideoRow({
  videos,
  playingId,
  onPlay,
  whatsapp,
}: {
  videos: VideoView[];
  /** One video plays at a time on the page. */
  playingId?: string;
  onPlay: (id?: string) => void;
  whatsapp: string;
}) {
  const [wideIndex, setWideIndex] = useState(0);
  const [previewId, setPreviewId] = useState<string>();
  const [tallIds, setTallIds] = useState<string[]>([]);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastPlayed = useRef<string>();
  // Below 900px the videos stand under each other, so the words go right under the playing one
  const isSideBySide = useMediaQuery('(min-width: 900px)');
  const playingHere = videos.find(({ id }) => id === playingId);
  const isTall = (video: VideoView) => video.isTall || tallIds.includes(video.id);

  // Back to the cover after closing, for people who use the keyboard
  useEffect(() => {
    if (lastPlayed.current && !playingId)
      buttons.current[lastPlayed.current]?.focus({ preventScroll: true });
    lastPlayed.current = playingHere?.id;
  }, [playingId, playingHere]);

  const startPreview = (video: VideoView) => {
    if (window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches)
      setPreviewId(video.id);
  };

  const details = playingHere && <Details video={playingHere} whatsapp={whatsapp} />;

  return (
    <>
      <div className={`${styles.row} ${playingHere && isTall(playingHere) ? styles.rowTall : ''}`}>
        {videos.map((video, index) => {
          const canPlayHere = Boolean(video.src || video.playerUrl);
          const isPlaying = video === playingHere;
          const isWide = playingHere ? isPlaying : index === wideIndex;
          return (
            <Fragment key={video.id}>
              <article
                {...(video.isOwn && !isPlaying && editable(video.id, 'reel', 'title'))}
                className={`${styles.tile} ${isWide ? styles.tileWide : ''} ${
                  isPlaying ? (isTall(video) ? styles.playingTall : styles.playing) : ''
                }`}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'mouse') return;
                  setWideIndex(index);
                  startPreview(video);
                }}
                onPointerLeave={() => setPreviewId(undefined)}
                onFocus={() => setWideIndex(index)}
              >
                <VideoCover video={video} className={styles.media} />
                {video.src && previewId === video.id && !isPlaying && (
                  <video
                    src={video.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className={styles.preview}
                  />
                )}

                {isPlaying ? (
                  <InlinePlayer
                    video={video}
                    onClose={() => onPlay(undefined)}
                    onShape={(tall) => tall && setTallIds((ids) => [...ids, video.id])}
                  />
                ) : (
                  <>
                    <span className={styles.playMark} aria-hidden="true">
                      {canPlayHere ? (
                        <Play size={18} fill="currentColor" />
                      ) : (
                        <ArrowUpRight size={20} />
                      )}
                    </span>

                    <div className={styles.caption}>
                      {video.platform && <p className={styles.platform}>{video.platform}</p>}
                      <h3 className={styles.tileTitle}>
                        {canPlayHere ? (
                          <button
                            ref={(element) => {
                              buttons.current[video.id] = element;
                            }}
                            type="button"
                            className={styles.tileAction}
                            onClick={() => onPlay(video.id)}
                          >
                            <span className="sr-only">Play video: </span>
                            {video.title}
                          </button>
                        ) : (
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.tileAction}
                          >
                            {video.title}
                            <span className="sr-only"> (opens on {video.platform})</span>
                          </a>
                        )}
                      </h3>
                      {video.description && <p className={styles.tileText}>{video.description}</p>}
                    </div>
                  </>
                )}
              </article>
              {isPlaying && !isSideBySide && details}
            </Fragment>
          );
        })}
      </div>
      {isSideBySide && details}
    </>
  );
}

/** Videos on the Gallery page: the doctor's own first, then the built-in ones. They play in place. */
export function ClinicalExperiences() {
  const content = usePage('galleryPage');
  const { instagram, whatsapp } = useContact();
  const allVideos = useVideos();
  const [playingId, setPlayingId] = useState<string>();
  const [showsAll, setShowsAll] = useState(false);
  const videos = showsAll ? allVideos : allVideos.slice(0, firstCount);

  if (allVideos.length === 0) return null;

  return (
    <section
      id="clinical-experiences"
      className={styles.section}
      aria-labelledby="clinical-experiences-heading"
    >
      <div className="container-main">
        <header className={styles.header}>
          <div>
            <p className={styles.label} {...edit('reelsLabel')}>
              {content.reelsLabel}
            </p>
            <h2 id="clinical-experiences-heading" className={styles.headline}>
              <span {...edit('reelsHeading')}>{content.reelsHeading}</span>{' '}
              <span className={styles.headlineAccent} {...edit('reelsHeadingAccent')}>
                {content.reelsHeadingAccent}
              </span>
            </h2>
          </div>
          <div className={styles.intro}>
            <p {...edit('reelsText')}>{content.reelsText}</p>
            {instagram && (
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.followLink}
              >
                <span>More on Instagram</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </header>

        {toRows(videos).map((row) => (
          <VideoRow
            key={row[0].id}
            videos={row}
            playingId={playingId}
            onPlay={setPlayingId}
            whatsapp={whatsapp}
          />
        ))}

        {videos.length < allVideos.length && (
          <div className="mt-10 text-center">
            <button
              type="button"
              className={buttonVariants({ variant: 'outlineDark' })}
              onClick={() => setShowsAll(true)}
            >
              Show {allVideos.length - videos.length} more
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
