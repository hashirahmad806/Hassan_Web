import { useEffect, useState } from 'react';

const breakpoints = {
  sm: 375,
  md: 768,
  lg: 1024,
  xl: 1440,
} as const;

type Breakpoint = keyof typeof breakpoints;

/**
 * Returns true when the viewport is at least as wide as the breakpoint, or matches a full media query.
 */
export function useMediaQuery(breakpoint: Breakpoint | `(${string}`): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const query = breakpoint in breakpoints ? `(min-width: ${breakpoints[breakpoint as Breakpoint]}px)` : breakpoint;
    const media = window.matchMedia(query);
    setMatches(media.matches);

    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [breakpoint]);

  return matches;
}

/**
 * Detects low-end devices for disabling heavy 3D/parallax.
 */
export function useLowEndDevice(): boolean {
  const [isLowEnd, setIsLowEnd] = useState(false);

  useEffect(() => {
    const cores = navigator.hardwareConcurrency ?? 4;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const saveData = connection?.saveData ?? false;
    setIsLowEnd(cores <= 2 || saveData);
  }, []);

  return isLowEnd;
}
