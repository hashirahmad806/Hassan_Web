import { lazy, Suspense, type ReactNode } from 'react';
import { LenisProvider } from '@/animations/lenis';
import { SiteContentProvider } from '@/content/SiteContentProvider';
import { isInDashboard } from '@/lib/sanity/dashboard';

// Visitors never download this
const DashboardBridge = lazy(() => import('@/dashboard/DashboardBridge'));

export interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Root providers: smooth scrolling, client-managed content and, inside the dashboard, click-to-edit.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <LenisProvider>
      <SiteContentProvider>{children}</SiteContentProvider>
      {isInDashboard && (
        <Suspense fallback={null}>
          <DashboardBridge />
        </Suspense>
      )}
    </LenisProvider>
  );
}
