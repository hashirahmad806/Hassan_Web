import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/ui';
import { editHome } from '@/content/editFields';
import { useHomeContent } from '@/content/SiteContentProvider';
import { useVideos } from '@/hooks/useVideos';
import { VideoCard } from './VideoCard';

/**
 * The look around the clinic or, when the client hides that video in the Gallery form, his newest
 * video that can play on the website. See VideoCard for what is downloaded when.
 */
export function ClinicVideo() {
  const { videoHeading, videoText } = useHomeContent();
  const videos = useVideos();

  const video =
    videos.find(({ id }) => id === 'clinic') ??
    videos.find(({ src, playerUrl }) => src || playerUrl);
  if (!video) return null;

  return (
    <section className="bg-sand py-16 text-charcoal-text md:py-28" aria-labelledby="video-heading">
      <div className="container-main grid items-center gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <div>
          <h2
            id="video-heading"
            className="text-balance font-headline-lg text-4xl leading-[1.12] md:text-5xl"
            {...editHome('videoHeading')}
          >
            {videoHeading}
          </h2>
          <p
            className="mt-4 max-w-md font-body-md text-base leading-relaxed text-on-surface-variant md:text-lg"
            {...editHome('videoText')}
          >
            {videoText}
          </p>
          <Link
            to="/gallery"
            className="group mt-6 inline-flex min-h-11 items-center gap-2 font-body-md text-base font-semibold text-gold-deep underline-offset-4 hover:underline"
          >
            See the gallery
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>

        <Reveal>
          <VideoCard key={video.id} video={video} />
        </Reveal>
      </div>
    </section>
  );
}
