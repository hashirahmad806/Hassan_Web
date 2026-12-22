/**
 * Click-to-edit support. All of this is inactive for ordinary visitors: it only switches on when
 * the website is shown inside the clinic's own Sanity dashboard ("Edit my website").
 */
const DASHBOARD_URL = 'https://hassanbds.sanity.studio';
const TRUSTED_ORIGINS = [DASHBOARD_URL, ...(import.meta.env.DEV ? ['http://localhost:3333'] : [])];

/** Another website could also put this one in a frame and send it fake content, so check who it is. */
export function isTrustedDashboard(parentUrl: string): boolean {
  try {
    return TRUSTED_ORIGINS.includes(new URL(parentUrl).origin);
  } catch {
    return false;
  }
}

function detectDashboard(): boolean {
  if (typeof window === 'undefined' || window.self === window.top) return false;
  return isTrustedDashboard(window.location.ancestorOrigins?.[0] ?? document.referrer);
}

export const isInDashboard = detectDashboard();

export type EditAttribute = { 'data-sanity'?: string };

export function toEditAttribute(
  active: boolean,
  id: string,
  type: string,
  path: string,
): EditAttribute {
  if (!active) return {};
  return {
    'data-sanity': `id=${id};type=${type};path=${path};base=${encodeURIComponent(DASHBOARD_URL)}`,
  };
}

/**
 * Marks an element as editable: `<h1 {...editable('homePage', 'homePage', 'heroHeading')}>`.
 * List items are addressed by key, for example `heroStats:abc.value`.
 */
export const editable = (id: string, type: string, path: string) =>
  toEditAttribute(isInDashboard, id, type, path);

/**
 * Inside the dashboard, reports the result of a query again whenever the client edits something,
 * including changes that are not published yet. The signed-in dashboard sends the results, so
 * the website needs no key. Does nothing for visitors.
 */
export function onDashboardEdit<T>(
  query: string,
  params: Record<string, unknown>,
  onData: (data: T | null) => void,
): () => void {
  if (!isInDashboard) return () => {};
  let isCurrent = true;
  let unsubscribe = () => {};
  import('@/dashboard/queryStore').then(({ queryStore }) => {
    if (!isCurrent) return;
    unsubscribe = queryStore.createFetcherStore<T>(query, params).subscribe((state) => {
      if (!state.loading && !state.error && state.data !== undefined)
        onData(state.data as T | null);
    });
  });
  return () => {
    isCurrent = false;
    unsubscribe();
  };
}
