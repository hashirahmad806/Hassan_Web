import { useCallback, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { editPage } from '@/content/editFields';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { useVideos, type VideoView } from '@/hooks/useVideos';
import { editable } from '@/lib/sanity/dashboard';
import { VideoPlayer } from './VideoPlayer';
import styles from './ClinicalExperiences.module.css';

const edit = editPage('galleryPage');

/** Three covers fit side by side. Four are shown as two and two, so none is left alone. */
function toRows(videos: VideoView[]): VideoView[][] {
  const perRow = videos.length === 4 ? 2 : 3;
  const rows: VideoView[][] = [];
  for (let i = 0; i < videos.length; i += perRow) rows.push(videos.slice(i, i + perRow));
  return rows;
}

function VideoRow({
  videos,
  isEditable,
  onPlay,
}: {
  videos: VideoView[];
  isEditable: boolean;
  onPlay: (video: VideoView) => void;
}) {
  const [wideIndex, setWideIndex] = useState(0);
  const [previewId, setPreviewId] = useState<string>();

  const startPreview = (video: VideoView) => {
    if (window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches)
      setPreviewId(video.id);
  };

  return (
    <div className={styles.row}>
      {videos.map((video, index) => {
        const canPlayHere = Boolean(video.src || video.playerUrl);
        return (
          <article
            key={video.id}
            {...(isEditable && editable(video.id, 'reel', 'title'))}
            className={`${styles.tile} ${index === wideIndex ? styles.tileWide : ''}`}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'mouse') return;
              setWideIndex(index);
              startPreview(video);
            }}
            onPointerLeave={() => setPreviewId(undefined)}
            onFocus={() => setWideIndex(index)}
          >
            {video.cover ? (
              <img src={video.cover} alt="" loading="lazy" className={styles.media} />
            ) : (
              video.src && (
                <video
                  src={`${video.src}#t=0.5`}
                  preload="metadata"
                  muted
                  playsInline
                  className={styles.media}
                />
              )
            )}
            {video.src && previewId === video.id && (
              <video src={video.src} autoPlay muted loop playsInline className={styles.preview} />
            )}

            <span className={styles.playMark} aria-hidden="true">
              {canPlayHere ? <Play size={18} fill="currentColor" /> : <ArrowUpRight size={20} />}
            </span>

            <div className={styles.caption}>
              {video.platform && <p className={styles.platform}>{video.platform}</p>}
              <h3 className={styles.tileTitle}>
                {canPlayHere ? (
                  <button type="button" className={styles.tileAction} onClick={() => onPlay(video)}>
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
          </article>
        );
      })}
    </div>
  );
}

/** Videos on the Gallery page: the doctor's own once added, the built-in ones until then. */
export function ClinicalExperiences() {
  const content = usePage('galleryPage');
  const { instagram } = useContact();
  const { videos: allVideos, isOwn } = useVideos();
  const [playing, setPlaying] = useState<VideoView | null>(null);
  const closePlayer = useCallback(() => setPlaying(null), []);

  return (
    <section
      id="clinical-experiences"
      className={styles.section}
      aria-labelledby="clinical-experiences-heading"
    >
      <div className={styles.container}>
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

        {toRows(allVideos).map((videos) => (
          <VideoRow key={videos[0].id} videos={videos} isEditable={isOwn} onPlay={setPlaying} />
        ))}
      </div>

      {playing && <VideoPlayer video={playing} onClose={closePlayer} />}
    </section>
  );
}
