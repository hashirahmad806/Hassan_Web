import { lazy, Suspense, type ReactNode } from 'react';
import { Routes, Route } from 'react-router-dom';

import HomePage from '@/app/pages/HomePage';
import { PageHead } from '@/app/PageHead';
import { ScrollToLocation } from '@/app/ScrollToLocation';
import { useSiteContentReady } from '@/content/SiteContentProvider';
const AboutPage = lazy(() => import('@/app/pages/AboutPage'));
const ServicesPage = lazy(() => import('@/app/pages/ServicesPage'));
const GalleryPage = lazy(() => import('@/app/pages/GalleryPage'));
const ResearchPage = lazy(() => import('@/app/pages/ResearchPage'));
const JournalPage = lazy(() => import('@/app/pages/JournalPage'));
const ArticlePage = lazy(() => import('@/app/pages/ArticlePage'));
const ContactPage = lazy(() => import('@/app/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/app/pages/NotFoundPage'));

/** Waits briefly for saved content, so old words or photos never flash first. */
function WhenContentReady({ children }: { children: ReactNode }) {
  const isReady = useSiteContentReady();
  return isReady ? children : <div className="min-h-screen bg-background" aria-busy="true" />;
}

/**
 * Application router with code-split routes.
 */
export function AppRouter() {
  return (
    <>
      <PageHead />
      <ScrollToLocation />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/about"
          element={
            <Suspense fallback={null}>
              <WhenContentReady>
                <AboutPage />
              </WhenContentReady>
            </Suspense>
          }
        />
        <Route
          path="/services"
          element={
            <Suspense fallback={null}>
              <WhenContentReady>
                <ServicesPage />
              </WhenContentReady>
            </Suspense>
          }
        />
        <Route
          path="/gallery"
          element={
            <Suspense fallback={null}>
              <WhenContentReady>
                <GalleryPage />
              </WhenContentReady>
            </Suspense>
          }
        />
        <Route
          path="/research"
          element={
            <Suspense fallback={null}>
              <WhenContentReady>
                <ResearchPage />
              </WhenContentReady>
            </Suspense>
          }
        />
        <Route
          path="/journal"
          element={
            <Suspense fallback={null}>
              <WhenContentReady>
                <JournalPage />
              </WhenContentReady>
            </Suspense>
          }
        />
        <Route
          path="/journal/:slug"
          element={
            <Suspense fallback={null}>
              <ArticlePage />
            </Suspense>
          }
        />
        <Route
          path="/contact"
          element={
            <Suspense fallback={null}>
              <WhenContentReady>
                <ContactPage />
              </WhenContentReady>
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <Suspense fallback={null}>
              <NotFoundPage />
            </Suspense>
          }
        />
      </Routes>
    </>
  );
}
