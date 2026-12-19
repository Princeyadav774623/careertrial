import type { SimEvent, TaskResult } from "../../contracts";
export type Actions = {
  wrong: number;
  facts: number[];
  passes: number;
  total: number;
  deploy: number;
  fix: string;
  watched: boolean;
  grade: number;
};
export function score(
  e: SimEvent,
  a: Actions,
  timeSec: number,
  hintsUsed: number,
  note: string,
): TaskResult {
  const values: Record<string, number> = {
    spot_bug: Math.max(20, 100 - 20 * a.wrong),
    pm_message: a.facts.length * 25,
    code_task: Math.min(
      100,
      Math.round((a.passes / a.total) * 100) + (timeSec < 60 ? 10 : 0),
    ),
    ci_fix: Math.round((a.passes / a.total) * 100),
    incident_decision:
      (a.deploy === 482 ? 60 : 0) + (a.fix ? 20 : 0) + (timeSec < 90 ? 20 : 0),
    team_update: a.grade,
    canary_deploy: a.watched ? 100 : 50,
  };
  const score = values[e.type] ?? 100;
  return {
    eventId: e.id,
    skills: e.skills,
    timeSec,
    hintsUsed,
    score,
    note,
    outcome: score === 100 ? "success" : score ? "partial" : "fail",
  };
}
