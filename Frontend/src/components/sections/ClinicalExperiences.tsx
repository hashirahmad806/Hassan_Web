import { useCallback, useMemo, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { editPage } from '@/content/editFields';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { clinicalExperiencesContent } from '@/content';
import { useSanityList } from '@/hooks/useSanityList';
import { urlForImage } from '@/lib/sanity/image';
import { editable } from '@/lib/sanity/dashboard';
import { reelsQuery } from '@/lib/sanity/queries';
import { fetchSanityReels } from '@/lib/sanity/services';
import type { SanityReel } from '@/lib/sanity/types';
import { readVideoLink } from '@/lib/videoLinks';
import { VideoPlayer } from './VideoPlayer';
import styles from './ClinicalExperiences.module.css';

import clinicVideo from '@/assets/images/real/makeover_reel.mp4';
import checkupVideo from '@/assets/images/real/checkup_video.mp4';
import treatmentVideo from '@/assets/images/real/gallery_video.mp4';
import clinicCover from '@/assets/images/real/video_cover_clinic.webp';
import checkupCover from '@/assets/images/real/video_cover_checkup.webp';
import treatmentCover from '@/assets/images/real/video_cover_treatment.webp';

const edit = editPage('galleryPage');

export interface VideoView {
  id: string;
  title: string;
  description?: string;
  /** Where it was posted, such as "Instagram". */
  platform?: string;
  url?: string;
  /** Video file that plays on the website itself. */
  src?: string;
  playerUrl?: string;
  cover?: string;
  isTall: boolean;
}

const builtInFiles: Record<string, { src: string; cover: string; isTall: boolean }> = {
  clinic: { src: clinicVideo, cover: clinicCover, isTall: false },
  checkup: { src: checkupVideo, cover: checkupCover, isTall: true },
  treatment: { src: treatmentVideo, cover: treatmentCover, isTall: false },
};

const builtInVideos: VideoView[] = clinicalExperiencesContent.items.map((item) => ({
  ...item,
  ...builtInFiles[item.id],
}));

function toVideoView(reel: SanityReel): VideoView {
  const link = readVideoLink(reel.link);
  return {
    id: reel._id,
    title: reel.title,
    description: reel.description,
    platform: link?.platform,
    url: link?.url,
    src: reel.videoUrl ?? undefined,
    playerUrl: link?.playerUrl,
    cover: reel.coverImage?.asset
      ? urlForImage(reel.coverImage).width(1000).height(1000).fit('max').url()
      : link?.cover,
    isTall: link?.isTall ?? false,
  };
}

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
  const savedReels = useSanityList<SanityReel>(fetchSanityReels, reelsQuery);
  // The dashboard preview also receives videos that are not filled in yet
  const ownVideos = useMemo(
    () =>
      savedReels
        .filter((reel) => reel.title && (reel.videoUrl || readVideoLink(reel.link)))
        .map(toVideoView),
    [savedReels],
  );
  const hasOwnVideos = ownVideos.length > 0;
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

        {toRows(hasOwnVideos ? ownVideos : builtInVideos).map((videos) => (
          <VideoRow
            key={videos[0].id}
            videos={videos}
            isEditable={hasOwnVideos}
            onPlay={setPlaying}
          />
        ))}
      </div>

      {playing && <VideoPlayer video={playing} onClose={closePlayer} />}
    </section>
  );
}
