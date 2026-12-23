import type { EditAttribute } from '@/lib/sanity/dashboard';

export interface SectionHeadingProps {
  id?: string;
  label?: string;
  heading: string;
  /** Second part of the heading, in gold. */
  accent?: string;
  description?: string;
  align?: 'left' | 'center';
  /** `dark` is for sections with a dark background. */
  tone?: 'light' | 'dark';
  className?: string;
  /** These make the words clickable in the dashboard. */
  labelEdit?: EditAttribute;
  headingEdit?: EditAttribute;
  accentEdit?: EditAttribute;
  descriptionEdit?: EditAttribute;
}

/** The heading of a page section: small line, heading and introduction. */
export function SectionHeading({
  id,
  label,
  heading,
  accent,
  description,
  align = 'left',
  tone = 'light',
  className = '',
  labelEdit,
  headingEdit,
  accentEdit,
  descriptionEdit,
}: SectionHeadingProps) {
  const isDark = tone === 'dark';
  const gold = isDark ? 'text-gold-accent' : 'text-gold-deep';

  return (
    <div className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''} ${className}`}>
      {label && (
        <p className={`mb-3 font-body-md text-base ${gold}`} {...labelEdit}>
          {label}
        </p>
      )}
      <h2
        id={id}
        className={`text-balance font-headline-lg text-headline-lg-mobile md:text-headline-lg ${
          isDark ? 'text-cream' : 'text-charcoal-text'
        }`}
      >
        <span {...headingEdit}>{heading}</span>
        {accent && (
          <>
            {' '}
            <em className={gold} {...accentEdit}>
              {accent}
            </em>
          </>
        )}
      </h2>
      {description && (
        <p
          className={`mt-4 font-body-md text-[17px] leading-relaxed ${
            isDark ? 'text-outline-variant' : 'text-on-surface-variant'
          }`}
          {...descriptionEdit}
        >
          {description}
        </p>
      )}
    </div>
  );
}
