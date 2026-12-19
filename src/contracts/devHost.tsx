'use client';
// src/contracts/devHost.tsx — tiny host that runs any CareerModule standalone (FROZEN after kickoff).
// Logs telemetry to the console, answers mentor questions with a stub,
// and shows the SessionResult as JSON when onComplete fires.
import { useMemo, useState } from 'react';
import type { CareerModule, MentorApi, SessionResult, TelemetryEvent } from './index';

export function DevHost({ module }: { module: CareerModule }) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [events, setEvents] = useState<TelemetryEvent[]>([]);

  const scenario = module.scenarios[scenarioIdx];
  const session = scenario?.sessions[sessionIdx];

  const mentor = useMemo<MentorApi>(
    () => ({
      async ask(question, ctx) {
        await new Promise((r) => setTimeout(r, 400));
        return `[stub mentor] You asked: "${question}" (event ${ctx.eventId}). The real mentor will explain, not solve.`;
      },
    }),
    [],
  );

  if (!scenario || !session) {
    return <p className="p-6">This module has no scenarios yet.</p>;
  }

  const restart = () => {
    setResult(null);
    setEvents([]);
    setRunKey((k) => k + 1);
  };

  const { Component } = module;
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-raised p-3 text-sm">
        <strong>DevHost · {module.displayName}</strong>
        <label className="flex items-center gap-1">
          Scenario
          <select
            className="min-h-11 rounded border border-line bg-raised px-2"
            value={scenarioIdx}
            onChange={(e) => {
              setScenarioIdx(Number(e.target.value));
              setSessionIdx(0);
              restart();
            }}
          >
            {module.scenarios.map((s, i) => (
              <option key={s.id} value={i}>
                {s.id}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1">
          Session
          <select
            className="min-h-11 rounded border border-line bg-raised px-2"
            value={sessionIdx}
            onChange={(e) => {
              setSessionIdx(Number(e.target.value));
              restart();
            }}
          >
            {scenario.sessions.map((s, i) => (
              <option key={s.id} value={i}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <button className="min-h-11 rounded border border-line px-3" onClick={restart}>
          Restart
        </button>
        <span className="text-muted">telemetry events: {events.length} (see console)</span>
      </header>

      <main className="w-full">
        {result ? (
          <div className="p-4">
            <h2 className="mb-2 font-bold">onComplete fired: SessionResult</h2>
            <pre className="overflow-auto rounded bg-sunken p-3 text-xs">{JSON.stringify(result, null, 2)}</pre>
            <button className="mt-3 min-h-11 rounded border border-line px-3" onClick={restart}>
              Run again
            </button>
          </div>
        ) : (
          <Component
            key={`${scenario.id}-${session.id}-${runKey}`}
            scenario={scenario}
            session={session}
            locale={scenario.locale}
            mentor={mentor}
            onTelemetry={(e) => {
              console.log('[telemetry]', e);
              setEvents((prev) => [...prev, e]);
            }}
            onComplete={(r) => {
              console.log('[onComplete]', r);
              setResult(r);
            }}
          />
        )}
      </main>
    </div>
  );
}

export default DevHost;
