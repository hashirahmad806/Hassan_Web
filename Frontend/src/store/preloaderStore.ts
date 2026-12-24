import { create } from 'zustand';

interface PreloaderState {
  hasSeenIntro: boolean;
  setHasSeenIntro: (val: boolean) => void;
}

const KEY = 'introSeen';

/**
 * The opening animation plays once per visit, on computers only. Phones are often on mobile data,
 * so there the doctor's photo comes first.
 */
export function skipsIntro(): boolean {
  if (!window.matchMedia('(min-width: 1024px)').matches) return true;
  try {
    return sessionStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

export const usePreloaderStore = create<PreloaderState>((set) => ({
  hasSeenIntro: skipsIntro(),
  setHasSeenIntro: (val) => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      // Without storage the animation plays again after a reload
    }
    set({ hasSeenIntro: val });
  },
}));
