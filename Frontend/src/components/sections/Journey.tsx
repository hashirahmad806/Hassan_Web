import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { editHome, editPage, itemPath } from '@/content/editFields';
import { useHomeContent, usePage } from '@/content/SiteContentProvider';

const editContactPage = editPage('contactPage');

/** The visit steps from the Contact page. A gold line follows the reader from one to the next. */
export function Journey() {
  const { journeyHeading } = useHomeContent();
  const { visitSteps } = usePage('contactPage');
  const listRef = useRef<HTMLOListElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 0.8', 'end 0.55'],
  });
  const [progress, setProgress] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', setProgress);

  const steps = visitSteps.filter((step) => step.title);
  const isReached = (index: number) =>
    reducedMotion || progress >= (index / Math.max(steps.length, 1)) * 0.95;
  const line = reducedMotion ? 1 : scrollYProgress;

  return (
    <section id="journey" className="bg-surface py-16 md:py-28" aria-labelledby="journey-heading">
      <div className="container-main">
        <h2
          id="journey-heading"
          className="font-headline-lg text-4xl leading-[1.12] text-charcoal-text md:text-5xl"
          {...editHome('journeyHeading')}
        >
          {journeyHeading}
        </h2>

        <div className="relative mt-10 md:mt-14">
          {/* Down the side on a phone, across the top on a larger screen */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[19px] top-0 w-0.5 bg-outline-variant md:hidden"
          >
            <motion.div
              className="h-full w-full origin-top bg-gold-accent"
              style={{ scaleY: line }}
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[19px] hidden h-0.5 bg-outline-variant md:block"
          >
            <motion.div
              className="h-full w-full origin-left bg-gold-accent"
              style={{ scaleX: line }}
            />
          </div>

          <ol ref={listRef} className="relative grid gap-10 md:auto-cols-fr md:grid-flow-col">
            {steps.map((step, index) => (
              <li key={step._key ?? step.title} className="flex gap-6 md:block md:pr-8">
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-headline-md text-lg transition-colors duration-500 ${
                    isReached(index)
                      ? 'border-gold-accent bg-gold-accent text-[#14110e]'
                      : 'border-outline-variant bg-surface text-on-surface-variant'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="pt-1 md:pt-6">
                  <h3
                    className="font-headline-md text-2xl text-charcoal-text"
                    {...editContactPage(itemPath('visitSteps', step, 'title'))}
                  >
                    {step.title}
                  </h3>
                  <p
                    className="mt-2 max-w-sm font-body-md text-base leading-relaxed text-on-surface-variant"
                    {...editContactPage(itemPath('visitSteps', step, 'description'))}
                  >
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
