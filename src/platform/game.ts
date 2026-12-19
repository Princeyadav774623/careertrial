// Game rules: scenario selection, level locking, XP and effort badges.
import type { CareerId, CareerModule, Scenario, TaskResult } from '@/src/contracts';
import { runKey, type DB, type Run, type Student } from './store';

export const MAX_LEVEL = 4;
export const HINT_COST = 5;

/** Pick the scenario for a level: match mode and language first, then fall back gracefully. */
export function scenarioFor(mod: CareerModule, level: number, student: Pick<Student, 'mode' | 'locale'> | null): Scenario | undefined {
  const atLevel = mod.scenarios.filter((s) => s.level === level);
  const mode = student?.mode ?? 'day';
  const locale = student?.locale ?? 'en';
  return (
    atLevel.find((s) => s.duration === mode && s.locale === locale) ??
    atLevel.find((s) => s.duration === mode && s.locale === 'en') ??
    atLevel.find((s) => s.locale === locale) ??
    atLevel[0]
  );
}

export function levelsOf(mod: CareerModule): number[] {
  const set = new Set(mod.scenarios.map((s) => s.level));
  return [...set].sort((a, b) => a - b);
}

/** Hints the platform saw for one event during one run (counted from telemetry inside the run's time window,
 *  so an abandoned or earlier attempt of the same session doesn't count). */
export function hintsFor(db: DB, run: Run, eventId: string): number {
  const end = run.finishedAt ?? Infinity;
  return db.telemetry.filter(
    (t) => t.kind === 'hint_used' && t.scenarioId === run.scenarioId && t.sessionId === run.sessionId && t.eventId === eventId && t.ts >= run.startedAt && t.ts <= end,
  ).length;
}

export function taskHints(db: DB, run: Run, t: TaskResult): number {
  return Math.max(t.hintsUsed, hintsFor(db, run, t.eventId));
}

export function runXp(db: DB, run: Run): number {
  const raw = run.tasks.reduce((sum, t) => sum + t.score - HINT_COST * taskHints(db, run, t), 0);
  return Math.max(0, Math.round(raw));
}

/** Latest finished run per (scenario, session), keyed by runKey. */
export function finishedRuns(db: DB, careerId?: CareerId): Map<string, Run> {
  const m = new Map<string, Run>();
  for (const r of db.runs) {
    if (!r.finishedAt) continue;
    if (careerId && r.careerId !== careerId) continue;
    m.set(runKey(r.scenarioId, r.sessionId), r);
  }
  return m;
}

export type LevelStatus = 'locked' | 'current' | 'done';

export interface LevelInfo {
  level: number;
  scenario: Scenario;
  status: LevelStatus;
  sessionsDone: number;
  totalSessions: number;
  xp: number;
  maxXp: number;
  /** Index of the next session to play (week mode), or null if done. */
  nextSessionIndex: number | null;
  /** Week mode: real time when the next session unlocks (0 = now). */
  nextUnlockAt: number;
}

export function levelInfos(db: DB, mod: CareerModule): LevelInfo[] {
  const done = finishedRuns(db, mod.careerId);
  const out: LevelInfo[] = [];
  let prevDone = true;
  for (const level of levelsOf(mod)) {
    const scenario = scenarioFor(mod, level, db.student)!;
    const runs = scenario.sessions.map((s) => done.get(runKey(scenario.id, s.id)));
    const sessionsDone = runs.filter(Boolean).length;
    const total = scenario.sessions.length;
    const isDone = sessionsDone === total;
    const status: LevelStatus = isDone ? 'done' : prevDone ? 'current' : 'locked';
    const nextIdx = isDone ? null : runs.findIndex((r) => !r);
    out.push({
      level,
      scenario,
      status,
      sessionsDone,
      totalSessions: total,
      xp: runs.reduce((s, r) => s + (r ? runXp(db, r) : 0), 0),
      maxXp: scenario.sessions.reduce((s, sess) => s + sess.events.length * 100, 0),
      nextSessionIndex: nextIdx,
      nextUnlockAt: db.week[scenario.id]?.nextUnlockAt ?? 0,
    });
    prevDone = isDone;
  }
  return out;
}

export function totalXp(db: DB): number {
  let sum = 0;
  for (const r of finishedRuns(db).values()) sum += runXp(db, r);
  return sum;
}

/** Start of the next real day (local time): week mode unlocks one session per day. */
export function startOfTomorrow(now = Date.now()): number {
  const d = new Date(now);
  d.setHours(24, 0, 0, 0);
  return d.getTime();
}

// ---------- Badges: for effort, never talent ----------

export interface BadgeDef {
  id: string;
  label: string; // i18n key
  icon: 'flag' | 'phone' | 'wrench' | 'calendar' | 'compass' | 'hand' | 'mountain';
}

export const BADGES: BadgeDef[] = [
  { id: 'first-session', label: 'badge.firstSession', icon: 'flag' },
  { id: 'first-swe', label: 'badge.firstSwe', icon: 'wrench' },
  { id: 'first-sales', label: 'badge.firstSales', icon: 'phone' },
  { id: 'asked-for-help', label: 'badge.askedForHelp', icon: 'hand' },
  { id: 'full-week', label: 'badge.fullWeek', icon: 'calendar' },
  { id: 'two-careers', label: 'badge.twoCareers', icon: 'compass' },
  { id: 'level-4', label: 'badge.level4', icon: 'mountain' },
];

/** Badges newly earned given the current DB state (call after saving a session). */
export function newBadges(db: DB, modules: CareerModule[]): string[] {
  const have = new Set(db.badges.map((b) => b.id));
  const earned: string[] = [];
  const finished = [...finishedRuns(db).values()];
  const add = (id: string, cond: boolean) => {
    if (cond && !have.has(id)) earned.push(id);
  };
  add('first-session', finished.length > 0);
  add('first-swe', finished.some((r) => r.careerId === 'swe'));
  add('first-sales', finished.some((r) => r.careerId === 'sales'));
  add('asked-for-help', db.telemetry.some((t) => t.kind === 'hint_used'));
  add('two-careers', new Set(finished.map((r) => r.careerId)).size >= 2);
  add('level-4', finished.some((r) => r.level >= 4));
  const fullWeek = modules.some((m) =>
    m.scenarios.some((s) => s.duration === 'week' && s.sessions.every((sess) => finished.some((r) => r.scenarioId === s.id && r.sessionId === sess.id))),
  );
  add('full-week', fullWeek);
  return earned;
}
