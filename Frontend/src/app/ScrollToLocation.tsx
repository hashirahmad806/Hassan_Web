import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { useLenis } from '@/hooks';
import { isInDashboard } from '@/lib/sanity/dashboard';

/** How long to wait for a part of a page that is still loading. */
const MAX_WAIT_MS = 4000;

/** Starts each page at the top, or at the part named in the link, such as /services#cosmetic. */
export function ScrollToLocation() {
  const { pathname, hash, key } = useLocation();
  const isBackOrForward = useNavigationType() === 'POP';
  const { lenis } = useLenis();
  const shown = useRef({ pathname, hash: '' });

  useEffect(() => {
    const isSamePage = shown.current.pathname === pathname;
    const isSamePart = isSamePage && shown.current.hash === hash;
    shown.current = { pathname, hash };
    // The dashboard keeps updating the address of the page being edited, which must not move it
    if (isSamePart && (!hash || isInDashboard)) return undefined;
    if (!hash) {
      // The browser restores the position itself when going back
      if (isBackOrForward) return undefined;
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      return undefined;
    }
    const startedAt = Date.now();
    const find = () => {
      const part = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!part && Date.now() - startedAt < MAX_WAIT_MS) return;
      clearInterval(timer);
      if (!part) return;
      lenis?.resize();
      // scroll-margin in globals.css keeps the part clear of the navigation bar
      part.scrollIntoView();
    };
    const timer = setInterval(find, 50);
    return () => clearInterval(timer);
    // `key` changes on every click, so the same link works twice
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash, key]);

  return null;
}
