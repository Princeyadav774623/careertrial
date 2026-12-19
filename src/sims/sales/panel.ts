import type { Locale, TaskResult } from '@/contracts';
import type { LlmClient } from './llm';
import type { EventType, SalesEvent } from './events';
import type { PersonaId, Pipeline, Stage, Target } from './types';

export interface Message {
  from: 'rep' | 'customer';
  text: string;
}
export type Threads = Partial<Record<PersonaId, { messages: Message[]; score: number }>>;

export type PanelResult = Pick<TaskResult, 'outcome' | 'score' | 'note'>;

/** Everything a panel may use. Panels never touch telemetry or onComplete directly. */
export interface PanelProps<T extends EventType> {
  event: Extract<SalesEvent, { type: T }>;
  locale: Locale;
  llm: LlmClient;
  /** What really happened with each customer so far today. */
  actual: Pipeline;
  /** Where the student has put each card. */
  board: Pipeline;
  setBoard(next: Pipeline): void;
  threads: Threads;
  setThread(id: PersonaId, messages: Message[], score: number): void;
  moveActual(id: PersonaId, stage: Stage): void;
  results: TaskResult[];
  target: Target | null;
  onAction(data: Record<string, unknown>): void;
  onHint(): void;
  onToast(text: string): void;
  /** Ends this event. Pass null for events that aren't scored. */
  onDone(result: PanelResult | null): void;
}

export const outcomeFor = (score: number): TaskResult['outcome'] => (score >= 70 ? 'success' : score >= 40 ? 'partial' : 'fail');
