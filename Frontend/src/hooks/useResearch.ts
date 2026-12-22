import { useEffect, useState } from 'react';
import { builtInPapers } from '@/content/scholarlyContent';
import { isWebAddress, type Award, type Paper, type ResearchPost } from '@/lib/research';
import { sanityClient } from '@/lib/sanity/client';
import { onDashboardEdit } from '@/lib/sanity/dashboard';
import { researchQuery } from '@/lib/sanity/queries';

interface Research {
  papers: Paper[];
  posts: ResearchPost[];
  awards: Award[];
}

/** While someone is still filling in a form in the dashboard, the preview receives unfinished items. */
const withoutUnfinished = ({ papers, posts, awards }: Research): Research => ({
  papers: papers.filter((paper) => paper.title),
  posts: posts.filter((post) => post.title && isWebAddress(post.link)),
  awards: awards.filter((award) => award.title),
});

/** Publications, posts and awards added by the doctor. Null while loading. */
export function useResearch(): Research | null {
  const [research, setResearch] = useState<Research | null>(null);

  useEffect(() => {
    let isCurrent = true;
    const show = (data: Research | null) => {
      if (isCurrent && data) setResearch(withoutUnfinished(data));
    };
    sanityClient
      .fetch<Research>(researchQuery)
      .then(show)
      .catch(() => show({ papers: builtInPapers, posts: [], awards: [] }));
    const stopLive = onDashboardEdit<Research>(researchQuery, {}, show);
    return () => {
      isCurrent = false;
      stopLive();
    };
  }, []);

  return research;
}
