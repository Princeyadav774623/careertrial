// src/contracts/index.ts — FROZEN after kickoff
import type { ComponentType } from 'react';

export type CareerId = 'swe' | 'sales';
export type Duration = 'day' | 'week';
export type Locale = 'en' | 'hi';
export type SkillTag = string; // 'debugging', 'communication', 'objection-handling'

export interface Scenario {
  id: string;              // 'swe-l3-prod-incident-day'
  careerId: CareerId;
  level: number;           // 1 = fully guided … 4 = independent
  title: string;
  duration: Duration;      // 'day' = 1 session, 'week' = 5 sessions
  locale: Locale;
  intro: { role: string; company: string; brief: string };
  sessions: Session[];
  whyCollege: WhyCollegeLink[];
}

export interface Session {
  id: string;
  label: string;           // 'Your day' or 'Monday'
  events: SimEvent[];      // ordered by atMinute
}

export interface SimEvent {
  id: string;
  type: string;            // module-defined: 'pm_message', 'alert', 'call' …
  atMinute: number;        // sim minutes from session start
  skills: SkillTag[];
  mentorHints?: string[];  // revealed one at a time on request
  payload: Record<string, unknown>; // typed inside the module
}

export interface WhyCollegeLink {
  skill: SkillTag;
  subject: string;         // 'Data Structures'
  where: string;           // 'B.Tech CSE, Year 2'
  note: string;            // one line tying the task to the subject
}

export interface TelemetryEvent {
  ts: number;
  scenarioId: string;
  sessionId: string;
  eventId: string;
  kind: 'started' | 'action' | 'hint_used' | 'completed' | 'abandoned';
  data?: Record<string, unknown>;
}

export interface TaskResult {
  eventId: string;
  skills: SkillTag[];
  outcome: 'success' | 'partial' | 'fail' | 'skipped';
  score: number;           // 0–100
  timeSec: number;
  hintsUsed: number;
  note?: string;           // one plain sentence: what the student did
}

export interface SessionResult {
  scenarioId: string;
  sessionId: string;
  tasks: TaskResult[];
}

export interface MentorApi {
  ask(question: string, ctx: { scenarioId: string; eventId: string }): Promise<string>;
}

export interface SimModuleProps {
  scenario: Scenario;
  session: Session;
  locale: Locale;
  mentor: MentorApi;
  onTelemetry(e: TelemetryEvent): void;
  onComplete(r: SessionResult): void;
}

export interface CareerModule {
  careerId: CareerId;
  displayName: string;     // 'Software Engineer'
  tagline: string;         // 'Ship features, fix production, deploy'
  scenarios: Scenario[];
  Component: ComponentType<SimModuleProps>;
}

// Shared LLM route, POST /api/llm
export interface LlmRequest {
  system: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  json?: boolean;          // true = reply must be valid JSON
}
export interface LlmResponse { text: string }
