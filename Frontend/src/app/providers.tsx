import { lazy, Suspense, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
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
      {/* Movement is switched off for visitors whose device asks for less of it */}
      <MotionConfig reducedMotion="user">
        <SiteContentProvider>{children}</SiteContentProvider>
      </MotionConfig>
      {isInDashboard && (
        <Suspense fallback={null}>
          <DashboardBridge />
        </Suspense>
      )}
    </LenisProvider>
  );
}
