import { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import { isDoctor, isWebAddress, shortAuthors, toCitation, type Paper } from '@/lib/research';
import { editable } from '@/lib/sanity/dashboard';

const actionClass =
  'inline-flex min-h-11 items-center gap-1.5 font-body-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-accent';

function Authors({ names, doctorName }: { names: string[]; doctorName: string }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? names : shortAuthors(names, doctorName);
  const isShortened = visible.includes(null);

  return (
    <p className="font-body-md text-sm leading-relaxed text-on-surface-variant">
      {visible.map((author, index) => (
        <span key={index}>
          {author === null ? (
            '…'
          ) : isDoctor(author, doctorName) ? (
            <strong className="font-semibold text-on-surface">{author}</strong>
          ) : (
            author
          )}
          {index < visible.length - 1 && ', '}
        </span>
      ))}
      {isShortened && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="ml-2 py-1 text-primary underline underline-offset-4"
        >
          Show all {names.length} authors
        </button>
      )}
    </p>
  );
}

function CopyCitation({ paper }: { paper: Paper }) {
  const [isCopied, setIsCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(toCitation(paper));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2400);
  };

  return (
    <button type="button" onClick={copy} className={actionClass}>
      {isCopied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      <span aria-live="polite">{isCopied ? 'Copied' : 'Copy citation'}</span>
    </button>
  );
}

/** One paper in the list. Anything the doctor left empty is left out. */
export function PublicationItem({ paper, doctorName }: { paper: Paper; doctorName: string }) {
  const edit = (field: string) => (paper._id ? editable(paper._id, 'scholarlyWork', field) : {});
  const { title, authors = [], journal, year, topic, abstract, link, pdfUrl } = paper;

  return (
    <article
      aria-label={title}
      className="grid gap-x-10 gap-y-3 border-t border-outline-variant/50 py-8 md:grid-cols-[6rem_1fr] md:py-10"
    >
      <p className="font-display-lg text-2xl text-primary md:pt-0.5" {...edit('year')}>
        {year}
      </p>
      <div className="max-w-3xl space-y-3">
        <h3
          className="text-pretty font-display-lg text-xl leading-snug text-on-surface md:text-2xl"
          {...edit('title')}
        >
          {title}
        </h3>
        {(journal || topic) && (
          <p className="font-body-md text-sm text-on-surface-variant">
            {journal && (
              <em className="text-primary" {...edit('journal')}>
                {journal}
              </em>
            )}
            {journal && topic && ' · '}
            {topic && <span {...edit('topic')}>{topic}</span>}
          </p>
        )}
        {authors.length > 0 && (
          <div {...edit('authors')}>
            <Authors names={authors} doctorName={doctorName} />
          </div>
        )}
        {abstract && (
          <details className="group">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-body-md text-sm font-medium text-primary underline-offset-4 hover:underline">
              Summary
            </summary>
            <p
              className="whitespace-pre-line pb-2 font-body-md text-sm leading-relaxed text-on-surface-variant"
              {...edit('abstract')}
            >
              {abstract}
            </p>
          </details>
        )}
        <div className="flex flex-wrap gap-x-6">
          {isWebAddress(link) && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className={actionClass}
              {...edit('link')}
            >
              Read the paper
              <ArrowUpRight size={15} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          {isWebAddress(pdfUrl) && (
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className={actionClass}>
              <FileText size={15} aria-hidden="true" />
              Open the PDF
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          <CopyCitation paper={paper} />
        </div>
      </div>
    </article>
  );
}
