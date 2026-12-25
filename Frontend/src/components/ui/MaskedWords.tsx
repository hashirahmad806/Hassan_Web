import { Fragment, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import type { EditAttribute } from '@/lib/sanity/dashboard';

interface MaskedWordsProps {
  text: string;
  className?: string;
  /** Seconds before the first word appears. */
  baseDelay?: number;
  stagger?: number;
  /** Makes the words clickable in the dashboard. */
  edit?: EditAttribute;
}

/** "Dr." stays with the name after it, so that a narrow screen never separates them. */
const WORDS = /(?:Dr\. )?\S+/g;

/** Each word of a heading slides up from behind its own edge. */
export function MaskedWords({
  text,
  className,
  baseDelay = 0,
  stagger = 0.09,
  edit,
}: MaskedWordsProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10px' });

  return (
    <span ref={ref} className={className} {...edit}>
      {(text.match(WORDS) ?? []).map((word, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          {/* The padding leaves room for letters that hang down or lean out, such as g, y and italics */}
          <span className="-mx-[0.06em] -mb-[0.14em] inline-block overflow-hidden px-[0.06em] pb-[0.18em] align-bottom">
            <motion.span
              className="inline-block"
              initial={{ y: '110%', opacity: 0 }}
              animate={inView ? { y: '0%', opacity: 1 } : undefined}
              transition={{
                duration: 0.75,
                ease: [0.16, 1, 0.3, 1],
                delay: baseDelay + index * stagger,
              }}
            >
              {word}
            </motion.span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}
