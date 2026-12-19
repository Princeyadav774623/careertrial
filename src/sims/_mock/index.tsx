'use client';
// Stand-in CareerModule used by the platform until Members 2 and 3 merge their real modules.
// It follows every contract rule, so it doubles as a reference implementation.
import { useEffect, useRef, useState } from 'react';
import type {
  CareerId,
  CareerModule,
  Scenario,
  Session,
  SimEvent,
  SimModuleProps,
  TaskResult,
} from '@/src/contracts';
import { Button, Card, Badge } from '@/src/contracts/ui';
import { MOCK_CAREERS, WEEK_DAYS, type MockEventSeed, type MockOption } from './content';

// Wall-clock helper (kept outside components so the React compiler doesn't flag handlers).
const now = () => Date.now();

function toEvent(seed: MockEventSeed, idPrefix: string, atMinute: number): SimEvent {
  return {
    id: `${idPrefix}-${seed.key}`,
    type: seed.type,
    atMinute,
    skills: seed.skills,
    mentorHints: seed.hints,
    payload: { from: seed.from, prompt: seed.prompt, options: seed.options },
  };
}

function buildScenarios(careerId: CareerId): Scenario[] {
  const c = MOCK_CAREERS[careerId];
  const byKey = new Map(c.pool.map((e) => [e.key, e]));
  const out: Scenario[] = [];
  for (const lvl of c.levels) {
    const seeds = lvl.events.map((k) => byKey.get(k)!).filter(Boolean);
    const skills = new Set(seeds.flatMap((s) => s.skills));
    const whyCollege = c.whyCollege.filter((w) => skills.has(w.skill));
    const base = { careerId, level: lvl.level, title: lvl.title, locale: 'en' as const, whyCollege };
    const intro = { role: c.role, company: c.company, brief: lvl.brief };

    // Day mode: one session with all the level's events.
    const dayId = `${careerId}-l${lvl.level}-day`;
    out.push({
      ...base,
      id: dayId,
      duration: 'day',
      intro,
      sessions: [
        {
          id: `${dayId}-s1`,
          label: 'Your day',
          events: seeds.map((s, i) => toEvent(s, `${dayId}-s1-e${i}`, 15 + i * 75)),
        },
      ],
    });

    // Week mode: five sessions, each with two events, rotating through the level's events plus the pool.
    const weekId = `${careerId}-l${lvl.level}-week`;
    const rotation = [...seeds, ...c.pool.filter((p) => !lvl.events.includes(p.key))];
    const sessions: Session[] = WEEK_DAYS.map((day, d) => {
      const sid = `${weekId}-s${d + 1}`;
      const picks = [rotation[(d * 2) % rotation.length], rotation[(d * 2 + 1) % rotation.length]];
      return { id: sid, label: day, events: picks.map((s, i) => toEvent(s, `${sid}-e${i}`, 20 + i * 120)) };
    });
    const weekSkills = new Set(sessions.flatMap((s) => s.events.flatMap((e) => e.skills)));
    out.push({
      ...base,
      id: weekId,
      duration: 'week',
      intro: { ...intro, brief: `${lvl.brief} This plays out over a full work week.` },
      sessions,
      whyCollege: c.whyCollege.filter((w) => weekSkills.has(w.skill)),
    });
  }
  return out;
}

function MockSim({ scenario, session, onTelemetry, onComplete }: SimModuleProps) {
  const accent = `var(--career-${scenario.careerId})`;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<MockOption | null>(null);
  const resultsRef = useRef<TaskResult[]>([]);
  const startedAt = useRef<number>(0);
  const completed = useRef(false);

  const event = session.events[idx];
  const payload = event?.payload as { from: string; prompt: string; options: MockOption[] } | undefined;

  // Module owns timing inside a session: each event "arrives" when the previous one is handled.
  useEffect(() => {
    if (!event) return;
    startedAt.current = now();
    onTelemetry({ ts: now(), scenarioId: scenario.id, sessionId: session.id, eventId: event.id, kind: 'started', data: { atMinute: event.atMinute } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const choose = (opt: MockOption, optIndex: number) => {
    if (picked || !event) return;
    setPicked(opt);
    const timeSec = Math.round((now() - startedAt.current) / 1000);
    const outcome: TaskResult['outcome'] = opt.score >= 80 ? 'success' : opt.score >= 40 ? 'partial' : 'fail';
    resultsRef.current.push({ eventId: event.id, skills: event.skills, outcome, score: opt.score, timeSec, hintsUsed: 0, note: opt.note });
    onTelemetry({ ts: now(), scenarioId: scenario.id, sessionId: session.id, eventId: event.id, kind: 'action', data: { option: optIndex, score: opt.score } });
  };

  const next = () => {
    if (!event) return;
    if (idx + 1 < session.events.length) {
      setPicked(null);
      setIdx(idx + 1);
      return;
    }
    if (completed.current) return;
    completed.current = true;
    onTelemetry({ ts: now(), scenarioId: scenario.id, sessionId: session.id, eventId: event.id, kind: 'completed' });
    onComplete({ scenarioId: scenario.id, sessionId: session.id, tasks: resultsRef.current });
  };

  if (!event || !payload) return null;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          Task {idx + 1} of {session.events.length}
        </span>
        <Badge tone={scenario.careerId === 'swe' ? 'swe' : 'sales'}>{event.type.replace('_', ' ')}</Badge>
      </div>
      <Card key={event.id}>
        <p className="text-sm font-semibold" style={{ color: accent }}>
          {payload.from}
        </p>
        <p className="mt-1 text-lg">{payload.prompt}</p>
      </Card>
      <div role="group" aria-label="Your choices" className="flex flex-col gap-2">
        {payload.options.map((opt, i) => {
          const isPicked = picked === opt;
          return (
            <button
              key={i}
              onClick={() => choose(opt, i)}
              disabled={!!picked && !isPicked}
              aria-pressed={isPicked}
              className="min-h-12 rounded-[var(--radius)] border-2 bg-raised p-3 text-left disabled:opacity-50"
              style={{ borderColor: isPicked ? accent : 'var(--border)' }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {picked && (
        <Card className="bg-sunken" aria-live="polite">
          <p>{picked.feedback}</p>
          <Button className="mt-3 w-full" accent={accent} onClick={next}>
            {idx + 1 < session.events.length ? 'Next task' : 'Finish session'}
          </Button>
        </Card>
      )}
    </div>
  );
}

export function createMockModule(careerId: CareerId): CareerModule {
  const c = MOCK_CAREERS[careerId];
  return {
    careerId,
    displayName: c.displayName,
    tagline: c.tagline,
    scenarios: buildScenarios(careerId),
    Component: MockSim,
  };
}
