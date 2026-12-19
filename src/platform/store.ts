'use client';
// Small storage interface. Backed by localStorage for now; swap the implementation for Supabase later
// without touching callers. Tables mirror the planned Supabase schema: students, runs, telemetry, results, feelings.
import type { CareerId, Duration, Locale, SessionResult, TaskResult, TelemetryEvent } from '@/src/contracts';

export type ClassLevel = 8 | 9 | 10 | 11 | 12;

export interface Student {
  id: string;
  cls: ClassLevel;
  locale: Locale;
  careers: CareerId[];
  mode: Duration;
  createdAt: number;
}

export interface Feeling {
  rating: 1 | 2 | 3 | 4 | 5;
  word?: string;
}

/** Session ids are only unique inside a scenario (the contract allows 's0' in every scenario), so runs are keyed by both. */
export const runKey = (scenarioId: string, sessionId: string) => `${scenarioId}::${sessionId}`;

export interface Run {
  scenarioId: string;
  sessionId: string;
  careerId: CareerId;
  level: number;
  startedAt: number;
  finishedAt?: number;
  tasks: TaskResult[];
  feeling?: Feeling;
}

interface WeekState {
  /** Real time when the next session of this scenario unlocks. */
  nextUnlockAt: number;
}

export interface DB {
  student: Student | null;
  runs: Run[];
  telemetry: TelemetryEvent[];
  week: Record<string, WeekState>;
  badges: { id: string; at: number }[];
  summaries: Record<string, { hash: string; summary: string; questions: string[] }>;
}

const KEY = 'careertrial:v1';
const EMPTY: DB = { student: null, runs: [], telemetry: [], week: {}, badges: [], summaries: {} };
const MAX_TELEMETRY = 2000;

const listeners = new Set<() => void>();
let cache: DB | null = null;

function load(): DB {
  if (cache) return cache;
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    cache = { ...EMPTY };
  }
  return cache!;
}

function save(mut: (db: DB) => DB) {
  const next = mut(load());
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  listeners.forEach((l) => l());
}

export const store = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  snapshot(): DB {
    return load();
  },
  /** Stable empty value used for server rendering. */
  empty(): DB {
    return EMPTY;
  },

  getStudent: () => load().student,
  saveStudent(s: Omit<Student, 'id' | 'createdAt'> & Partial<Pick<Student, 'id' | 'createdAt'>>) {
    save((db) => ({
      ...db,
      student: {
        id: s.id ?? db.student?.id ?? crypto.randomUUID(),
        createdAt: s.createdAt ?? db.student?.createdAt ?? Date.now(),
        cls: s.cls,
        locale: s.locale,
        careers: s.careers,
        mode: s.mode,
      },
    }));
  },

  startRun(r: Pick<Run, 'scenarioId' | 'sessionId' | 'careerId' | 'level'>) {
    save((db) => ({ ...db, runs: [...db.runs, { ...r, startedAt: Date.now(), tasks: [] }] }));
  },
  finishRun(result: SessionResult) {
    save((db) => {
      const runs = [...db.runs];
      for (let i = runs.length - 1; i >= 0; i--) {
        if (runs[i].scenarioId === result.scenarioId && runs[i].sessionId === result.sessionId && !runs[i].finishedAt) {
          runs[i] = { ...runs[i], finishedAt: Date.now(), tasks: result.tasks };
          break;
        }
      }
      return { ...db, runs };
    });
  },
  saveFeeling(scenarioId: string, sessionId: string, feeling: Feeling) {
    save((db) => {
      const runs = [...db.runs];
      for (let i = runs.length - 1; i >= 0; i--) {
        if (runs[i].scenarioId === scenarioId && runs[i].sessionId === sessionId && runs[i].finishedAt) {
          runs[i] = { ...runs[i], feeling };
          break;
        }
      }
      return { ...db, runs };
    });
  },
  logTelemetry(e: TelemetryEvent) {
    save((db) => ({ ...db, telemetry: [...db.telemetry, e].slice(-MAX_TELEMETRY) }));
  },

  getWeek: (scenarioId: string) => load().week[scenarioId],
  setWeekUnlock(scenarioId: string, at: number) {
    save((db) => ({ ...db, week: { ...db.week, [scenarioId]: { nextUnlockAt: at } } }));
  },

  addBadges(ids: string[]) {
    if (!ids.length) return;
    save((db) => ({ ...db, badges: [...db.badges, ...ids.map((id) => ({ id, at: Date.now() }))] }));
  },

  getSummary: (careerId: string) => load().summaries[careerId],
  saveSummary(careerId: string, v: { hash: string; summary: string; questions: string[] }) {
    save((db) => ({ ...db, summaries: { ...db.summaries, [careerId]: v } }));
  },

  reset() {
    save(() => ({ ...EMPTY }));
  },
};
