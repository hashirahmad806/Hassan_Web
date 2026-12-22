import { useEffect, useState } from 'react';
import { onDashboardEdit } from '@/lib/sanity/dashboard';

interface ListResult {
  data: unknown;
  isFallback?: boolean;
}

/**
 * Loads documents from Sanity once. Stays empty while loading, on failure and when nothing
 * is published, so the caller can keep showing its built-in content.
 * `fetcher` must be a stable reference. `query` keeps the list up to date inside the dashboard.
 */
export function useSanityList<T>(fetcher: () => Promise<ListResult>, query: string): T[] {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    let isCurrent = true;
    fetcher().then(({ data, isFallback }) => {
      if (isCurrent && !isFallback && Array.isArray(data)) setItems(data as T[]);
    });
    const stopLive = onDashboardEdit<T[]>(query, {}, (data) => {
      if (isCurrent) setItems(data ?? []);
    });
    return () => {
      isCurrent = false;
      stopLive();
    };
  }, [fetcher, query]);

  return items;
}
