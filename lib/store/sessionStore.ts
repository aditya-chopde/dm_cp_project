import { create } from 'zustand';
import type { ModuleSlug } from '@/lib/modules';

export interface ExperimentRecord {
  id: string;
  attemptNumber: number;
  moduleSlug: ModuleSlug;
  paramsLabel: string;
  outcomeLabel: string;
  hadCollision: boolean;
  maxOccupancy: number;
  averageOccupancy: number;
}

interface SessionState {
  problemsSolved: number;
  conceptsExplored: ModuleSlug[];
  experimentsRun: number;
  currentStreak: number;
  hintsUsed: number;
  experimentHistory: ExperimentRecord[];
  persistOptIn: boolean;
  recordConceptExplored: (slug: ModuleSlug) => void;
  recordExperiment: (
    record: Omit<ExperimentRecord, 'id' | 'attemptNumber'>
  ) => void;
  clearExperimentHistory: () => void;
  recordProblemAttempt: (correct: boolean) => void;
  recordHintUsed: () => void;
  setPersistOptIn: (optIn: boolean) => void;
  hydrateIfOptedIn: () => void;
}

const STORAGE_KEY = 'discretelab-session-v1';

function maybePersist(state: SessionState) {
  if (!state.persistOptIn || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        problemsSolved: state.problemsSolved,
        conceptsExplored: state.conceptsExplored,
        experimentsRun: state.experimentsRun,
        currentStreak: state.currentStreak,
        hintsUsed: state.hintsUsed,
        experimentHistory: state.experimentHistory.slice(0, 50),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export const useSessionStore = create<SessionState>((set, get) => ({
  problemsSolved: 0,
  conceptsExplored: [],
  experimentsRun: 0,
  currentStreak: 0,
  hintsUsed: 0,
  experimentHistory: [],
  persistOptIn: false,

  recordConceptExplored: (slug) =>
    set((state) => {
      if (state.conceptsExplored.includes(slug)) return state;
      const next = {
        ...state,
        conceptsExplored: [...state.conceptsExplored, slug],
      };
      maybePersist(next);
      return next;
    }),

  recordExperiment: (record) =>
    set((state) => {
      const moduleRuns = state.experimentHistory.filter(
        (r) => r.moduleSlug === record.moduleSlug
      ).length;
      const entry: ExperimentRecord = {
        ...record,
        id: `${record.moduleSlug}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        attemptNumber: moduleRuns + 1,
      };
      const next: SessionState = {
        ...state,
        experimentsRun: state.experimentsRun + 1,
        experimentHistory: [entry, ...state.experimentHistory].slice(0, 100),
      };
      maybePersist(next);
      return next;
    }),

  clearExperimentHistory: () =>
    set((state) => {
      const next = { ...state, experimentHistory: [] };
      maybePersist(next);
      return next;
    }),

  recordProblemAttempt: (correct) =>
    set((state) => {
      const next = {
        ...state,
        problemsSolved: correct ? state.problemsSolved + 1 : state.problemsSolved,
        currentStreak: correct ? state.currentStreak + 1 : 0,
      };
      maybePersist(next);
      return next;
    }),

  recordHintUsed: () =>
    set((state) => {
      const next = { ...state, hintsUsed: state.hintsUsed + 1 };
      maybePersist(next);
      return next;
    }),

  setPersistOptIn: (optIn) => {
    set({ persistOptIn: optIn });
    if (typeof window === 'undefined') return;
    if (optIn) {
      maybePersist(get());
    } else {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  },

  hydrateIfOptedIn: () => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SessionState>;
      set({
        persistOptIn: true,
        problemsSolved: parsed.problemsSolved ?? 0,
        conceptsExplored: Array.isArray(parsed.conceptsExplored)
          ? parsed.conceptsExplored
          : [],
        experimentsRun: parsed.experimentsRun ?? 0,
        currentStreak: parsed.currentStreak ?? 0,
        hintsUsed: parsed.hintsUsed ?? 0,
        experimentHistory: Array.isArray(parsed.experimentHistory)
          ? parsed.experimentHistory
          : [],
      });
    } catch {
      // ignore malformed storage
    }
  },
}));
