import { PortableText, type PortableTextBlock, type PortableTextComponents } from '@portabletext/react';
import { urlForImage } from '@/lib/sanity/image';

const calloutLabels: Record<string, string> = {
  tip: "Dentist's tip",
  warning: 'Important',
  info: 'Good to know',
  hygiene: 'Daily care reminder',
};

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mb-6">{children}</p>,
    h2: ({ children }) => (
      <h2 className="mb-4 mt-12 font-headline-md text-2xl text-charcoal-text md:text-3xl">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="mb-3 mt-8 font-headline-md text-xl text-charcoal-text">{children}</h3>,
    h4: ({ children }) => <h4 className="mb-3 mt-6 font-semibold text-charcoal-text">{children}</h4>,
    blockquote: ({ children }) => (
      <blockquote className="my-8 border-l-2 border-gold-accent pl-6 font-headline-md text-xl italic text-charcoal-text">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mb-6 list-disc space-y-2 pl-6 marker:text-gold-accent">{children}</ul>,
    number: ({ children }) => <ol className="mb-6 list-decimal space-y-2 pl-6 marker:text-primary">{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        {...(value?.blank ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="text-primary underline underline-offset-4 hover:text-charcoal-text"
      >
        {children}
      </a>
    ),
  },
  types: {
    image: ({ value }) =>
      value?.asset ? (
        <figure className="my-10">
          <img
            src={urlForImage(value).width(1400).url()}
            alt={value.alt ?? ''}
            loading="lazy"
            className="w-full rounded-2xl"
          />
          {value.caption && (
            <figcaption className="mt-3 text-center text-sm text-on-surface-variant">{value.caption}</figcaption>
          )}
        </figure>
      ) : null,
    dentalCallout: ({ value }) => (
      <aside className="my-8 rounded-2xl border border-gold-accent/50 bg-surface-container-low p-6">
        <p className="mb-1 font-label-caps text-xs uppercase tracking-widest text-primary">
          {calloutLabels[value.type] ?? 'Note'}
        </p>
        <p className="mb-2 font-headline-md text-lg text-charcoal-text">{value.title}</p>
        <p className="whitespace-pre-line text-base">{value.message}</p>
      </aside>
    ),
  },
};

/** Renders the formatted text the doctor writes in the Sanity Studio. */
export function ArticleBody({ value }: { value: PortableTextBlock[] }) {
  return (
    <div className="break-words font-body-md text-lg leading-relaxed text-on-surface-variant">
      <PortableText value={value} components={components} />
    </div>
  );
}
