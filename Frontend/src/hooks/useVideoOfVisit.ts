import { useEffect, useState } from 'react';
import type { VideoView } from './useVideos';

const STORAGE_KEY = 'homeVideo';

const lastSeen = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

/**
 * Puts another video first on every visit: the one after the video seen last time or, on the first
 * visit, any of them. Once `isSeen`, the order stays, even when the doctor's own videos load later.
 */
export function useVideoOfVisit(videos: VideoView[], isSeen: boolean): VideoView[] {
  const [chance] = useState(Math.random);
  const [last] = useState(lastSeen);
  const [seenId, setSeenId] = useState<string>();

  const find = (id: string | null | undefined) => videos.findIndex((video) => video.id === id);
  const lastIndex = find(last);
  let first = find(seenId);
  if (first < 0)
    first = lastIndex < 0 ? Math.floor(chance * videos.length) : (lastIndex + 1) % videos.length;
  const firstId = videos[first]?.id;

  useEffect(() => {
    if (!isSeen || !firstId) return;
    setSeenId(firstId);
    try {
      localStorage.setItem(STORAGE_KEY, firstId);
    } catch {
      // Private browsing: the next visit starts with any video
    }
  }, [isSeen, firstId]);

  return [...videos.slice(first), ...videos.slice(0, first)];
}
