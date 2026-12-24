import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import { createLenis, destroyLenis } from './lenis';

interface LenisContextValue {
  lenis: Lenis | null;
  reducedMotion: boolean;
}

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  reducedMotion: false,
});

export interface LenisProviderProps {
  children: ReactNode;
}

/**
 * Top-level provider that starts Lenis, the smooth scrolling.
 */
export function LenisProvider({ children }: LenisProviderProps) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const rafRef = useRef<number>();

  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    const instance = createLenis({ reducedMotion });
    setLenis(instance);

    const raf = (time: number) => {
      instance.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    };
    rafRef.current = requestAnimationFrame(raf);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      destroyLenis();
      setLenis(null);
    };
  }, [reducedMotion]);

  const value = useMemo(() => ({ lenis, reducedMotion }), [lenis, reducedMotion]);

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}

export function useLenisContext(): LenisContextValue {
  return useContext(LenisContext);
}
