import { create } from 'zustand';

export type ZoneId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type MuseumLanguage = 'EN' | 'MEI' | 'HI' | 'JA';

export interface MuseumState {
  activeZone: ZoneId;
  walkthroughProgress: number;
  language: MuseumLanguage;
  projectionMode: boolean;

  setActiveZone: (zone: ZoneId) => void;
  setWalkthroughProgress: (progress: number) => void;
  setLanguage: (language: MuseumLanguage) => void;
  setProjectionMode: (enabled: boolean) => void;
  toggleProjectionMode: () => void;
}

const clampProgress = (value: number): number => Math.min(1, Math.max(0, value));

export const useMuseumStore = create<MuseumState>((set) => ({
  activeZone: 1,
  walkthroughProgress: 0,
  language: 'EN',
  projectionMode: false,

  setActiveZone: (activeZone) => set({ activeZone }),
  setWalkthroughProgress: (walkthroughProgress) =>
    set({ walkthroughProgress: clampProgress(walkthroughProgress) }),
  setLanguage: (language) => set({ language }),
  setProjectionMode: (projectionMode) => set({ projectionMode }),
  toggleProjectionMode: () =>
    set((state) => ({ projectionMode: !state.projectionMode })),
}));
