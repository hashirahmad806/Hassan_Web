import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { editHome, itemPath } from '@/content/editFields';
import { useContact, useHomeContent, usePage } from '@/content/SiteContentProvider';
import { groupHref } from '@/content/treatmentGroups';
import { formatWhatsAppLink } from '@/utils';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary';

/** Patients know their problem, not the name of the treatment, so they start from the problem. */
export function ConcernChooser() {
  const { concernsHeading, concernsText, concerns } = useHomeContent();
  const { treatmentGroups } = usePage('servicesPage');
  const { whatsapp } = useContact();
  const [chosenIndex, setChosenIndex] = useState(0);

  const choices = concerns.filter((concern) => concern.title);
  // The list can get shorter while the doctor edits it
  const chosen = choices[chosenIndex] ?? choices[0];
  if (!chosen) return null;
  const edit = (field: string) => editHome(itemPath('concerns', chosen, field));

  return (
    <section className="bg-surface pt-16 md:pt-28" aria-labelledby="concerns-heading">
      <div className="container-main grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <fieldset className="min-w-0">
          <legend className="contents">
            <h2
              id="concerns-heading"
              className="text-balance font-headline-lg text-4xl leading-[1.12] text-charcoal-text md:text-5xl"
              {...editHome('concernsHeading')}
            >
              {concernsHeading}
            </h2>
          </legend>
          <p
            className="mt-4 max-w-lg font-body-md text-base leading-relaxed text-on-surface-variant"
            {...editHome('concernsText')}
          >
            {concernsText}
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {choices.map((concern, index) => (
              <label
                key={concern._key ?? concern.title}
                className="relative cursor-pointer"
                {...editHome(itemPath('concerns', concern, 'title'))}
              >
                <input
                  type="radio"
                  name="concern"
                  className="peer sr-only"
                  checked={concern === chosen}
                  onChange={() => setChosenIndex(index)}
                />
                <span className="flex min-h-16 items-center rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body-md text-base font-medium text-charcoal-text transition duration-200 hover:border-primary active:scale-[0.98] peer-checked:border-[#765d33] peer-checked:bg-[#765d33] peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary md:px-5">
                  {concern.title}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div
          className="flex min-h-[21rem] flex-col rounded-2xl bg-[#f3e8d9] p-7 text-charcoal-text md:p-10"
          aria-live="polite"
        >
          <motion.div
            key={chosen._key ?? chosen.title}
            className="flex flex-1 flex-col"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <p className="font-body-md text-base font-medium text-[#765d33]">{chosen.title}</p>
            {chosen.treatment && (
              <h3
                className="mt-2 font-headline-md text-3xl leading-tight md:text-4xl"
                {...edit('treatment')}
              >
                {chosen.treatment}
              </h3>
            )}
            {chosen.description && (
              <p
                className="mt-4 font-body-md text-base leading-relaxed text-on-surface-variant md:text-lg"
                {...edit('description')}
              >
                {chosen.description}
              </p>
            )}

            <div className="mt-auto flex flex-col gap-x-7 gap-y-3 pt-8 md:flex-row md:items-center">
              <a
                href={formatWhatsAppLink(
                  whatsapp,
                  `Hello Dr. Hassan, I found you on your website and would like help with this: ${chosen.title}. When could I visit?`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#765d33] px-6 py-3 font-body-md text-base font-semibold text-white transition duration-200 hover:bg-[#5f4a27] active:scale-[0.98] ${focusRing}`}
              >
                <MessageCircle size={18} aria-hidden="true" />
                Ask on WhatsApp
              </a>
              <Link
                to={groupHref(treatmentGroups, chosen.opens)}
                className={`group inline-flex min-h-12 items-center justify-center gap-2 font-body-md text-base font-semibold underline-offset-4 hover:underline ${focusRing}`}
              >
                About this treatment
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
