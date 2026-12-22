import { Brush, Award, ShieldCheck, Sparkles, HeartPulse } from 'lucide-react';
import { EditHint } from '@/components/ui';
import { editHome, itemPath } from '@/content/editFields';
import { useHomeContent } from '@/content/SiteContentProvider';

/** One icon per position; the client edits only the words. */
const icons = [Brush, ShieldCheck, Sparkles, HeartPulse];

/**
 * The Aura Standard philosophy section & professional accreditations bar.
 */
export function AuraStandard() {
  const { philosophyLabel, philosophyHeading, philosophyItems, accreditations } = useHomeContent();

  return (
    <section className="relative overflow-hidden bg-surface py-section-padding-mobile md:py-section-padding-desktop">
      <div className="container-main">
        <div className="mb-20 text-center">
          <span
            className="mb-4 inline-block font-label-caps text-label-caps uppercase tracking-[0.2em] text-gold-accent"
            {...editHome('philosophyLabel')}
          >
            {philosophyLabel}
          </span>
          <h2
            className="mx-auto max-w-3xl font-display-lg text-headline-lg-mobile text-primary md:text-headline-lg"
            {...editHome('philosophyHeading')}
          >
            {philosophyHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-12 text-center md:grid-cols-2 lg:grid-cols-4">
          {philosophyItems.map((item, index) => {
            const IconComponent = icons[index] ?? Award;
            return (
              <div
                key={item._key ?? item.title}
                className="group rounded-2xl p-6 transition-all duration-300 hover:bg-surface-container-lowest hover:shadow-[0_8px_30px_rgba(208,184,146,0.12)]"
              >
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gold-accent/10 text-gold-accent transition-all duration-500 group-hover:scale-110 group-hover:bg-gold-accent group-hover:text-surface-container-lowest group-hover:shadow-[0_0_20px_rgba(208,184,146,0.4)]">
                  <IconComponent size={36} strokeWidth={1.5} />
                </div>
                <h3
                  className="mb-4 font-display-lg text-xl text-primary"
                  {...editHome(itemPath('philosophyItems', item, 'title'))}
                >
                  {item.title}
                </h3>
                <p
                  className="font-body-md text-body-md text-on-surface-variant leading-relaxed"
                  {...editHome(itemPath('philosophyItems', item, 'description'))}
                >
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {accreditations.length > 0 ? (
          <div className="mt-24 border-t border-outline-variant/30 pt-12 text-center">
            <p className="mb-8 font-label-caps text-label-caps uppercase tracking-[0.2em] text-outline">
              Professional Accreditations
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8 opacity-70 grayscale transition-all duration-500 hover:grayscale-0 md:gap-16">
              {accreditations.map((badge) => (
                <div
                  key={badge}
                  {...editHome('accreditations')}
                  className="font-display-lg text-xl font-semibold text-primary"
                >
                  {badge}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EditHint edit={editHome('accreditations')}>
            Your professional accreditations appear here. Click to add the first one.
          </EditHint>
        )}
      </div>
    </section>
  );
}
