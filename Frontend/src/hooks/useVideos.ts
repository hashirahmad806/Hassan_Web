import { useMemo } from 'react';
import { clinicalExperiencesContent } from '@/content';
import { usePage } from '@/content/SiteContentProvider';
import { useSanityList } from '@/hooks/useSanityList';
import { urlForImage } from '@/lib/sanity/image';
import { reelsQuery } from '@/lib/sanity/queries';
import { fetchSanityReels } from '@/lib/sanity/services';
import type { SanityReel } from '@/lib/sanity/types';
import { readVideoLink } from '@/lib/videoLinks';

import clinicVideo from '@/assets/images/real/makeover_reel.mp4';
import clinicPreview from '@/assets/videos/clinic_loop.mp4';
import treatmentPreview from '@/assets/videos/treatment_loop.mp4';
import checkupVideo from '@/assets/images/real/checkup_video.mp4';
import treatmentVideo from '@/assets/images/real/gallery_video.mp4';
import clinicCover from '@/assets/images/real/video_cover_clinic.webp';
import checkupCover from '@/assets/images/real/video_cover_checkup.webp';
import treatmentCover from '@/assets/images/real/video_cover_treatment.webp';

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
  /** Short silent clip for the cover. Without one, the start of the video itself is used. */
  preview?: string;
  cover?: string;
  isTall: boolean;
  /** Added by the doctor, so it can be edited in the dashboard. */
  isOwn?: boolean;
}

const builtInFiles: Record<string, Pick<VideoView, 'src' | 'preview' | 'cover' | 'isTall'>> = {
  clinic: { src: clinicVideo, preview: clinicPreview, cover: clinicCover, isTall: false },
  checkup: { src: checkupVideo, cover: checkupCover, isTall: true },
  treatment: {
    src: treatmentVideo,
    preview: treatmentPreview,
    cover: treatmentCover,
    isTall: false,
  },
};

const builtInVideos: VideoView[] = clinicalExperiencesContent.items.map((item) => ({
  ...item,
  ...builtInFiles[item.id],
}));

function toVideoView(reel: SanityReel): VideoView {
  const link = readVideoLink(reel.link);
  const cover = [reel.coverImage, reel.videoUrl && reel.autoCover].find(
    (image) => image && image.asset,
  );
  return {
    id: reel._id,
    title: reel.title,
    description: reel.description,
    platform: link?.platform,
    url: link?.url,
    src: reel.videoUrl ?? undefined,
    playerUrl: link?.playerUrl,
    cover: cover ? urlForImage(cover).width(1000).height(1000).fit('max').url() : link?.cover,
    isTall: link?.isTall ?? false,
    isOwn: true,
  };
}

/** The doctor's own videos, newest first, then the built-in ones that he did not switch off. */
export function useVideos(): VideoView[] {
  const saved = useSanityList<SanityReel>(fetchSanityReels, reelsQuery);
  const { hiddenVideos } = usePage('galleryPage');
  return useMemo(
    () => [
      // The dashboard preview also receives videos that are not filled in yet
      ...saved
        .filter((reel) => reel.title && (reel.videoUrl || readVideoLink(reel.link)))
        .map(toVideoView),
      ...builtInVideos.filter(({ id }) => !hiddenVideos.includes(id)),
    ],
    [saved, hiddenVideos],
  );
}
