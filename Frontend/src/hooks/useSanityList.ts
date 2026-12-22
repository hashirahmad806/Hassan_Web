import { useEffect, useState } from 'react';

interface ListResult {
  data: unknown;
  isFallback?: boolean;
}

/**
 * Loads documents from Sanity once. Stays empty while loading, on failure and when nothing
 * is published, so the caller can keep showing its built-in content.
 * `fetcher` must be a stable reference.
 */
export function useSanityList<T>(fetcher: () => Promise<ListResult>): T[] {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    let isCurrent = true;
    fetcher().then(({ data, isFallback }) => {
      if (isCurrent && !isFallback && Array.isArray(data)) setItems(data as T[]);
    });
    return () => {
      isCurrent = false;
    };
  }, [fetcher]);

  return items;
}
