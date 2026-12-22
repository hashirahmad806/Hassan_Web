import { createQueryStore } from '@sanity/core-loader';
import { sanityClient } from '@/lib/sanity/client';

/** Loaded only inside the dashboard. */
export const queryStore = createQueryStore({
  client: sanityClient as unknown as NonNullable<Parameters<typeof createQueryStore>[0]['client']>,
  ssr: false,
});
