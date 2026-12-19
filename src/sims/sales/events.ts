import type { SimEvent, SkillTag } from '@/contracts';
import type { PersonaId, Pipeline, Target } from './types';

/** What each event type carries. The contract keeps payloads untyped, so this is where they get types. */
export interface Payloads {
  morning_target: { target: Target | null; brief: string; pipeline: Pipeline };
  product_intro: Record<string, never>;
  match_quiz: Record<string, never>;
  outreach: { personaIds: PersonaId[] };
  prospect_reply: {
    personaId: PersonaId;
    message: string;
    question: string;
    options: { text: string; points: number; feedback: string }[];
  };
  follow_up: { personaId?: PersonaId; earlier?: string; theirReply?: string };
  voice_call: { personaId: PersonaId; goal: string; plan: string[] };
  crm_update: { story?: string[]; truth?: Pipeline };
  wrap_up: Record<string, never>;
}
export type EventType = keyof Payloads;
export type SalesEvent = { [T in EventType]: Omit<SimEvent, 'type' | 'payload'> & { type: T; payload: Payloads[T] } }[EventType];

export function event<T extends EventType>(
  id: string,
  type: T,
  atMinute: number,
  payload: Payloads[T],
  skills: SkillTag[] = [],
  mentorHints: string[] = [],
): SimEvent {
  return { id, type, atMinute, skills, mentorHints, payload: payload as Record<string, unknown> };
}

const TYPES: Record<EventType, true> = {
  morning_target: true, product_intro: true, match_quiz: true, outreach: true, prospect_reply: true,
  follow_up: true, voice_call: true, crm_update: true, wrap_up: true,
};

export function salesEvents(events: SimEvent[]): SalesEvent[] {
  return events
    .filter((e) => e.type in TYPES)
    .sort((a, b) => a.atMinute - b.atMinute) as unknown as SalesEvent[];
}
