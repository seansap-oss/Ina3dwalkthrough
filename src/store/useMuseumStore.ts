import { create } from 'zustand';

export type ZoneId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** Preferred order per museum spec: EN, HI, MEI (Manipuri), JA (4th) */
export type MuseumLanguage = 'EN' | 'HI' | 'MEI' | 'JA';

export const LANGUAGE_ORDER: { code: MuseumLanguage; label: string }[] = [
  { code: 'EN', label: 'EN' },
  { code: 'HI', label: 'हिं' },
  { code: 'MEI', label: 'ꯃꯩꯇꯩꯂꯣꯟ' },
  { code: 'JA', label: '日本語' },
];

export interface ArtifactOverride {
  title?: Partial<Record<MuseumLanguage, string>>;
  story?: Partial<Record<MuseumLanguage, string>>;
  videoUrl?: string | null;
  audioUrls?: Partial<Record<MuseumLanguage, string>>;
  filmTitle?: string;
  filmDuration?: string;
}

export interface MuseumState {
  activeZone: ZoneId;
  walkthroughProgress: number;
  language: MuseumLanguage;
  projectionMode: boolean;
  artifactOverrides: Record<string, ArtifactOverride>;

  setActiveZone: (zone: ZoneId) => void;
  setWalkthroughProgress: (progress: number) => void;
  setLanguage: (language: MuseumLanguage) => void;
  setProjectionMode: (enabled: boolean) => void;
  toggleProjectionMode: () => void;

  setArtifactOverride: (id: string, patch: ArtifactOverride) => void;
  importArtifactOverrides: (data: Record<string, ArtifactOverride>) => void;
  resetArtifactOverrides: () => void;
}

const STORAGE_KEY = 'ina_museum_artifact_overrides_v1';

const loadOverrides = (): Record<string, ArtifactOverride> => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ArtifactOverride>;
  } catch {
    return {};
  }
};

const saveOverrides = (data: Record<string, ArtifactOverride>) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};

const clampProgress = (value: number): number => Math.min(1, Math.max(0, value));

export const useMuseumStore = create<MuseumState>((set) => ({
  activeZone: 1,
  walkthroughProgress: 0,
  language: 'EN',
  projectionMode: false,
  artifactOverrides: typeof window !== 'undefined' ? loadOverrides() : {},

  setActiveZone: (activeZone) => set({ activeZone }),
  setWalkthroughProgress: (walkthroughProgress) =>
    set({ walkthroughProgress: clampProgress(walkthroughProgress) }),
  setLanguage: (language) => set({ language }),
  setProjectionMode: (projectionMode) => set({ projectionMode }),
  toggleProjectionMode: () =>
    set((state) => ({ projectionMode: !state.projectionMode })),

  setArtifactOverride: (id, patch) =>
    set((state) => {
      const prev = state.artifactOverrides[id] ?? {};
      const nextItem: ArtifactOverride = {
        ...prev,
        ...patch,
        title: { ...(prev.title ?? {}), ...(patch.title ?? {}) },
        story: { ...(prev.story ?? {}), ...(patch.story ?? {}) },
        audioUrls: { ...(prev.audioUrls ?? {}), ...(patch.audioUrls ?? {}) },
      };
      const next = { ...state.artifactOverrides, [id]: nextItem };
      saveOverrides(next);
      return { artifactOverrides: next };
    }),

  importArtifactOverrides: (data) =>
    set(() => {
      saveOverrides(data);
      return { artifactOverrides: data };
    }),

  resetArtifactOverrides: () =>
    set(() => {
      saveOverrides({});
      return { artifactOverrides: {} };
    }),
}));
