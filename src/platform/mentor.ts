'use client';
import type { Locale, MentorApi, Scenario, TelemetryEvent } from '@/src/contracts';
import { callLlm } from './llm';

const SYSTEM =
  'You are a friendly senior colleague. Explain, don\'t solve. One to three short sentences. Never give career advice.';

/** Only plain top-level string fields of the payload reach the LLM, so module answer keys (scores etc.) never leak. */
function safeContext(payload: Record<string, unknown>): string {
  return Object.entries(payload)
    .filter(([, v]) => typeof v === 'string')
    .map(([k, v]) => `${k}: ${String(v).slice(0, 400)}`)
    .join('\n');
}

/**
 * MentorApi for the player shell: returns the next unused mentorHint for the event first,
 * then falls back to /api/llm. Every answer is logged as a `hint_used` telemetry event (costs 5 XP, never blocked).
 */
export function createMentor(opts: {
  scenario: Scenario;
  sessionId: string;
  locale: Locale;
  onTelemetry: (e: TelemetryEvent) => void;
}): MentorApi {
  const used = new Map<string, number>();
  const history = new Map<string, { role: 'user' | 'assistant'; content: string }[]>();

  return {
    async ask(question, ctx) {
      const session = opts.scenario.sessions.find((s) => s.id === opts.sessionId);
      const event = session?.events.find((e) => e.id === ctx.eventId);
      const log = (source: 'hint' | 'llm') =>
        opts.onTelemetry({ ts: Date.now(), scenarioId: ctx.scenarioId, sessionId: opts.sessionId, eventId: ctx.eventId, kind: 'hint_used', data: { source } });

      const n = used.get(ctx.eventId) ?? 0;
      const hints = event?.mentorHints ?? [];
      if (n < hints.length) {
        used.set(ctx.eventId, n + 1);
        log('hint');
        return hints[n];
      }

      const past = history.get(ctx.eventId) ?? [];
      const context = [
        `Workplace: ${opts.scenario.intro.company}. Student's role: ${opts.scenario.intro.role}. Level ${opts.scenario.level} of 4.`,
        `Scenario: ${opts.scenario.title}. ${opts.scenario.intro.brief}`,
        event ? `Current task (type ${event.type}, skills: ${event.skills.join(', ')}):\n${safeContext(event.payload)}` : '',
        `The student is in Class 8–12 with no work experience. Reply in ${opts.locale === 'hi' ? 'simple Hindi' : 'simple English'}.`,
      ]
        .filter(Boolean)
        .join('\n');
      const messages = [
        ...past.slice(-6),
        { role: 'user' as const, content: past.length ? question : `${context}\n\nStudent's question: ${question}` },
      ];
      const answer = await callLlm({ system: SYSTEM, messages });
      history.set(ctx.eventId, [...messages, { role: 'assistant', content: answer }]);
      log('llm');
      return answer;
    },
  };
}
