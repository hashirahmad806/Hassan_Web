import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { buttonVariants, EditHint, Reveal, SectionHeading } from '@/components/ui';
import {
  isVisible,
  sectionPlaces,
  sectionsAt,
  type AddedSection,
  type PageWithSections,
} from '@/content/addedSections';
import { useAddedSections, useContact } from '@/content/SiteContentProvider';
import { isWebAddress } from '@/lib/research';
import { dataset, projectId } from '@/lib/sanity/client';
import { editable, type EditAttribute } from '@/lib/sanity/dashboard';
import { urlForImage } from '@/lib/sanity/image';
import type { SanityImage } from '@/lib/sanity/types';
import { readVideoLink } from '@/lib/videoLinks';
import { formatWhatsAppLink } from '@/utils';
import { VideoCard } from './VideoCard';

interface PartProps {
  section: AddedSection;
  isDark: boolean;
  /** Makes one box of the section clickable in the dashboard. */
  edit: (path: string) => EditAttribute;
}

const backgrounds = {
  light: 'bg-surface text-charcoal-text',
  sand: 'bg-sand text-charcoal-text',
  dark: 'bg-night text-cream',
};
const softText = (isDark: boolean) => (isDark ? 'text-outline-variant' : 'text-on-surface-variant');
const headingId = (section: AddedSection) => `section-${section._key}`;

function Photo({
  photo,
  size: [width, height],
  className,
}: {
  photo: SanityImage;
  size: [number, number];
  className: string;
}) {
  return (
    <img
      src={urlForImage(photo).width(width).height(height).fit('crop').url()}
      alt={photo.alt ?? ''}
      loading="lazy"
      className={`w-full rounded-2xl object-cover ${className}`}
    />
  );
}

function Heading({ section, isDark, edit }: PartProps) {
  if (!section.heading) {
    if (!section.text) return null;
    return (
      <p
        className={`max-w-2xl whitespace-pre-line font-body-md text-[17px] leading-relaxed ${softText(isDark)}`}
        {...edit('text')}
      >
        {section.text}
      </p>
    );
  }
  return (
    <SectionHeading
      id={headingId(section)}
      tone={isDark ? 'dark' : 'light'}
      heading={section.heading}
      description={section.text}
      headingEdit={edit('heading')}
      descriptionEdit={edit('text')}
      className="[&>p]:whitespace-pre-line"
    />
  );
}

function SectionButton({ section, isDark, edit }: PartProps) {
  const { whatsapp, whatsappMessage } = useContact();
  const { buttonText, buttonOpens = '/contact', buttonLink } = section;
  if (!buttonText) return null;

  const className = buttonVariants({
    variant: isDark ? 'gold' : 'primary',
    className: 'mt-8 w-full md:w-auto',
  });
  if (buttonOpens.startsWith('/')) {
    return (
      <Link to={buttonOpens} className={className} {...edit('buttonText')}>
        {buttonText}
      </Link>
    );
  }
  const href =
    buttonOpens === 'whatsapp'
      ? formatWhatsAppLink(whatsapp, whatsappMessage)
      : isWebAddress(buttonLink)
        ? buttonLink
        : undefined;
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...edit('buttonText')}
    >
      {buttonText}
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}

function TextPhoto(props: PartProps) {
  const { section, edit } = props;
  const { photo } = section;
  const words = (
    <div>
      <Heading {...props} />
      <SectionButton {...props} />
    </div>
  );
  if (!photo?.asset) return words;
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={section.photoSide === 'left' ? 'lg:order-2' : ''}>{words}</div>
      <div {...edit('photo')}>
        <Photo photo={photo} size={[1200, 960]} className="aspect-[5/4]" />
      </div>
    </div>
  );
}

function Photos(props: PartProps) {
  const { section, isDark, edit } = props;
  const photos = (section.photos ?? []).filter((item) => item.photo?.asset);
  const columns =
    photos.length === 1
      ? ''
      : photos.length === 2
        ? 'md:grid-cols-2'
        : photos.length % 4 === 0
          ? 'grid-cols-2 lg:grid-cols-4'
          : 'grid-cols-2 lg:grid-cols-3';
  return (
    <>
      <Heading {...props} />
      <ul className={`mt-10 grid gap-4 md:gap-6 ${columns}`}>
        {photos.map(({ _key, title, photo }, index) => (
          <li key={_key} {...edit(`photos:${_key}`)}>
            <Reveal delay={(index % 4) * 0.08}>
              <figure>
                <Photo photo={photo!} size={[900, 675]} className="aspect-[4/3]" />
                {title && (
                  <figcaption className={`mt-3 font-body-md text-base ${softText(isDark)}`}>
                    {title}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}

function Questions(props: PartProps) {
  const { section, isDark, edit } = props;
  const line = isDark ? 'border-cream/20' : 'border-outline-variant';
  return (
    <div className="grid gap-10 lg:grid-cols-3 lg:gap-16">
      <Heading {...props} />
      <div className={`border-t lg:col-span-2 ${line}`}>
        {section.questions
          ?.filter((item) => item.title && item.description)
          .map(({ _key, title, description }) => (
            <details key={_key} className={`group border-b ${line}`}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 font-headline-md text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-accent [&::-webkit-details-marker]:hidden">
                <span {...edit(`questions:${_key}.title`)}>{title}</span>
                <Plus
                  size={22}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-300 group-open:rotate-45 ${
                    isDark ? 'text-gold-accent' : 'text-gold-deep'
                  }`}
                />
              </summary>
              <p
                className={`max-w-2xl whitespace-pre-line pb-6 font-body-md text-base leading-relaxed ${softText(isDark)}`}
                {...edit(`questions:${_key}.description`)}
              >
                {description}
              </p>
            </details>
          ))}
      </div>
    </div>
  );
}

function Cards(props: PartProps) {
  const { section, isDark, edit } = props;
  const cards = (section.cards ?? []).filter((card) => card.title);
  const TitleTag = section.heading ? 'h3' : 'h2';
  return (
    <>
      <Heading {...props} />
      <ul
        className={`mt-10 grid gap-10 md:grid-cols-2 ${cards.length % 2 && cards.length > 1 ? 'lg:grid-cols-3' : cards.length === 4 ? 'lg:grid-cols-4' : cards.length === 6 ? 'lg:grid-cols-3' : ''}`}
      >
        {cards.map(({ _key, title, description, photo }, index) => (
          <li key={_key}>
            <Reveal delay={(index % 4) * 0.08}>
              {photo?.asset && (
                <div className="mb-5" {...edit(`cards:${_key}.photo`)}>
                  <Photo photo={photo} size={[800, 600]} className="aspect-[4/3]" />
                </div>
              )}
              <div className={photo?.asset ? '' : 'border-t-2 border-gold-accent pt-5'}>
                <TitleTag className="font-headline-md text-2xl" {...edit(`cards:${_key}.title`)}>
                  {title}
                </TitleTag>
                {description && (
                  <p
                    className={`mt-3 whitespace-pre-line font-body-md text-base leading-relaxed ${softText(isDark)}`}
                    {...edit(`cards:${_key}.description`)}
                  >
                    {description}
                  </p>
                )}
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
      <SectionButton {...props} />
    </>
  );
}

/** Address of an uploaded file. Its name in Sanity looks like file-abc123-mp4. */
const fileUrl = (ref?: string) => {
  const [, id, type] = ref?.match(/^file-(\w+)-(\w+)$/) ?? [];
  return id && `https://cdn.sanity.io/files/${projectId}/${dataset}/${id}.${type}`;
};

function Video(props: PartProps) {
  const { section, isDark, edit } = props;
  const link = readVideoLink(section.link);
  const src = fileUrl(section.video?.asset?._ref);
  const canPlayHere = src || link?.playerUrl;
  const cover = section.cover?.asset ? section.cover : src ? section.autoCover : undefined;
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
      <Heading {...props} />
      {canPlayHere ? (
        <div className={section.heading ? '' : 'lg:col-span-2'} {...edit('cover')}>
          <VideoCard
            showTitle={false}
            video={{
              id: section._key,
              title: section.heading || 'Video',
              platform: link?.platform,
              url: link?.url,
              src,
              playerUrl: link?.playerUrl,
              cover: cover?.asset
                ? urlForImage(cover).width(1280).height(720).fit('crop').url()
                : link?.cover,
              isTall: link?.isTall ?? false,
            }}
          />
        </div>
      ) : (
        link && (
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: isDark ? 'gold' : 'primary',
              className: 'justify-self-start',
            })}
            {...edit('link')}
          >
            Watch on {link.platform}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )
      )}
    </div>
  );
}

function Announcement(props: PartProps) {
  return (
    <div className="flex flex-col justify-between gap-x-12 border-l-2 border-gold-accent pl-6 md:pl-10 lg:flex-row lg:items-center">
      <Heading {...props} />
      <div className="shrink-0 [&>*]:lg:mt-0">
        <SectionButton {...props} />
      </div>
    </div>
  );
}

const parts: Record<string, (props: PartProps) => ReactNode> = {
  textPhotoSection: TextPhoto,
  photosSection: Photos,
  questionsSection: Questions,
  cardsSection: Cards,
  videoSection: Video,
  announcementSection: Announcement,
};

/** The sections that the client added to one place of a page, in the order chosen in the dashboard. */
export function AddedSections({ page, place }: { page: PageWithSections; place: string }) {
  const sections = useAddedSections(page);
  const places = sectionPlaces[page];

  return (
    <>
      {sectionsAt(page, place, sections).map((section) => {
        const path = `addedSections:${section._key}`;
        const edit = (field: string) => editable(page, page, `${path}.${field}`);
        if (!isVisible(section)) {
          return (
            <EditHint key={section._key} edit={editable(page, page, path)}>
              {section.heading || 'Your new section'} is not shown to visitors: it is hidden, over
              or not filled in yet. Click here to open it.
            </EditHint>
          );
        }
        const Part = parts[section._type];
        const isDark = section.background === 'dark';
        const isShort = section._type === 'announcementSection';
        return (
          <section
            key={section._key}
            aria-labelledby={section.heading ? headingId(section) : undefined}
            className={`${isShort ? 'py-12 md:py-16' : 'py-16 md:py-24'} ${
              backgrounds[section.background ?? 'light'] ?? backgrounds.light
            }`}
          >
            <Reveal className="container-main">
              <Part section={section} isDark={isDark} edit={edit} />
            </Reveal>
          </section>
        );
      })}
      {place === places[places.length - 1] && (
        <EditHint edit={editable(page, page, 'addedSections')}>
          Click here to add a new section to this page. Visitors do not see this box.
        </EditHint>
      )}
    </>
  );
}
