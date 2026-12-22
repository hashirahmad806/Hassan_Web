import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

import HomePage from '@/app/pages/HomePage';
const AboutPage = lazy(() => import('@/app/pages/AboutPage'));
const ServicesPage = lazy(() => import('@/app/pages/ServicesPage'));
const GalleryPage = lazy(() => import('@/app/pages/GalleryPage'));
const ResearchPage = lazy(() => import('@/app/pages/ResearchPage'));
const JournalPage = lazy(() => import('@/app/pages/JournalPage'));
const ArticlePage = lazy(() => import('@/app/pages/ArticlePage'));
const ContactPage = lazy(() => import('@/app/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/app/pages/NotFoundPage'));

/**
 * Application router with code-split routes.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={
        <Suspense fallback={null}>
          <AboutPage />
        </Suspense>
      } />
      <Route path="/services" element={
        <Suspense fallback={null}>
          <ServicesPage />
        </Suspense>
      } />
      <Route path="/gallery" element={
        <Suspense fallback={null}>
          <GalleryPage />
        </Suspense>
      } />
      <Route path="/research" element={
        <Suspense fallback={null}>
          <ResearchPage />
        </Suspense>
      } />
      <Route path="/journal" element={
        <Suspense fallback={null}>
          <JournalPage />
        </Suspense>
      } />
      <Route path="/journal/:slug" element={
        <Suspense fallback={null}>
          <ArticlePage />
        </Suspense>
      } />
      <Route path="/contact" element={
        <Suspense fallback={null}>
          <ContactPage />
        </Suspense>
      } />
      <Route path="*" element={
        <Suspense fallback={null}>
          <NotFoundPage />
        </Suspense>
      } />
    </Routes>
  );
}
