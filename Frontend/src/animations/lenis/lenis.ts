import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

export interface LenisOptions {
  reducedMotion?: boolean;
}

/**
 * Creates and returns the Lenis smooth scroll singleton.
 */
export function createLenis(options: LenisOptions = {}): Lenis {
  if (lenisInstance) {
    return lenisInstance;
  }

  lenisInstance = new Lenis({
    duration: options.reducedMotion ? 0 : 1.2,
    easing: (t: number) => Math.min(1, 1.001 - 2 ** (-10 * t)),
    smoothWheel: !options.reducedMotion,
    touchMultiplier: 2,
  });

  return lenisInstance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function destroyLenis(): void {
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}
