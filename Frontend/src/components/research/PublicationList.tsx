import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Paper } from '@/lib/research';
import { PublicationItem } from './PublicationItem';

/** A short list is easier to read than to search. */
const SEARCH_FROM = 6;

const matches = (paper: Paper, words: string) =>
  [paper.title, paper.journal, paper.topic, paper.year, paper.abstract, ...(paper.authors ?? [])]
    .join(' ')
    .toLowerCase()
    .includes(words.trim().toLowerCase());

export function PublicationList({ papers, doctorName }: { papers: Paper[]; doctorName: string }) {
  const [words, setWords] = useState('');
  const [chosenTopic, setChosenTopic] = useState<string | null>(null);

  const topics = [...new Set(papers.flatMap((paper) => paper.topic || []))];
  // The chosen topic can disappear while the list is edited in the dashboard
  const topic = chosenTopic && topics.includes(chosenTopic) ? chosenTopic : null;
  const visible = papers.filter(
    (paper) => (!topic || paper.topic === topic) && matches(paper, words),
  );

  return (
    <>
      {papers.length >= SEARCH_FROM && (
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative w-full lg:max-w-sm">
            <span className="sr-only">Search publications</span>
            <Search
              size={17}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant"
            />
            <input
              type="search"
              value={words}
              onChange={(event) => setWords(event.target.value)}
              placeholder="Search by title, author or journal"
              className="min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest py-2 pl-10 pr-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary md:text-sm"
            />
          </label>
          {topics.length > 1 && (
            <div role="group" aria-label="Topic" className="flex flex-wrap gap-2">
              {[null, ...topics].map((option) => (
                <button
                  key={option ?? 'all'}
                  type="button"
                  aria-pressed={topic === option}
                  onClick={() => setChosenTopic(option)}
                  className={`min-h-11 rounded-full border px-4 font-body-md text-sm transition-colors ${
                    topic === option
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
                  }`}
                >
                  {option ?? 'All topics'}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="border-t border-outline-variant/50 py-10 font-body-md text-on-surface-variant">
          Nothing matches your search. Try fewer words or another topic.
        </p>
      ) : (
        visible.map((paper, index) => (
          <PublicationItem key={paper._id ?? index} paper={paper} doctorName={doctorName} />
        ))
      )}
    </>
  );
}
