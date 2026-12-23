import { useState } from 'react';
import type { VideoView } from '@/hooks/useVideos';

/**
 * The picture of a video before it plays: its cover or, when there is none or it cannot be loaded,
 * an early moment of an uploaded video. Shows nothing for a link without a picture, so the
 * background and title of the parent stay visible.
 */
export function VideoCover({ video, className }: { video: VideoView; className: string }) {
  const [failed, setFailed] = useState<string>();
  if (video.cover && failed !== video.cover)
    return (
      <img
        src={video.cover}
        alt=""
        loading="lazy"
        onError={() => setFailed(video.cover)}
        className={className}
      />
    );
  if (!video.src) return null;
  return (
    <video src={`${video.src}#t=1`} preload="metadata" muted playsInline className={className} />
  );
}
