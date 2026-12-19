import type { Locale } from '@/contracts';
import type { LlmClient } from '../llm';
import type { Line, Persona } from '../types';
import { VoiceError, type Listening, type VoiceEngine, type VoiceProblem } from '../voice/types';
import { takeTurn } from './customer';
import { initialState, type CallState } from './rules';

export type Phase = 'ringing' | 'listening' | 'thinking' | 'speaking' | 'ended';

export interface CallSnapshot {
  phase: Phase;
  recording: boolean;
  lines: Line[];
  partial: string;
  level: number;
  seconds: number;
  state: CallState;
  /** Why the mic isn't working, if it isn't. Typing still works. */
  problem: VoiceProblem | null;
  /** True once any reply came from the script instead of the AI. */
  scripted: boolean;
}

export const CALL_LIMIT_SEC = 6 * 60;
const RING_MS = 2400;

/**
 * Runs one call, outside React, so it can be tested with a fake voice and a fake clock.
 * Every async step checks `call.signal`: after hang-up nothing can speak, listen or change state.
 */
export class CallController {
  private snapshot: CallSnapshot = {
    phase: 'ringing', recording: false, lines: [], partial: '', level: 0, seconds: 0,
    state: initialState, problem: null, scripted: false,
  };
  private readonly listeners = new Set<() => void>();
  private readonly call = new AbortController();
  private speech: AbortController | null = null;
  private listening: Listening | null = null;
  private clock: ReturnType<typeof setInterval> | undefined;
  private started = false;
  private nextId = 0;

  constructor(
    private readonly deps: { persona: Persona; locale: Locale; engine: VoiceEngine; llm: LlmClient; limitSec?: number },
  ) {}

  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  async start(): Promise<void> {
    if (this.started) return;
    this.started = true;
    await new Promise((r) => setTimeout(r, RING_MS));
    if (this.over) return;
    this.clock = setInterval(() => this.tick(), 1000);
    await this.say(this.deps.persona.lines.greeting[this.deps.locale]);
    if (!this.over) this.set({ phase: 'listening' });
  }

  /** Start recording. Pressing while the customer talks interrupts them. */
  async talk(): Promise<void> {
    const { engine, locale } = this.deps;
    if (this.snapshot.phase === 'speaking') {
      this.interrupt();
      return;
    }
    if (this.snapshot.phase !== 'listening' || this.listening || !engine.canListen) return;
    const listening = engine.listen({
      locale,
      signal: this.call.signal,
      onPartial: (partial) => !this.over && this.set({ partial }),
      onLevel: (level) => !this.over && this.set({ level }),
    });
    this.listening = listening;
    this.set({ recording: true, partial: '', problem: null });
    let text = '';
    let problem: VoiceProblem | null = null;
    try {
      text = await listening.result;
    } catch (error) {
      problem = error instanceof VoiceError ? error.problem : 'failed';
    }
    this.listening = null;
    if (this.over) return;
    this.set({ recording: false, partial: '', level: 0, problem });
    if (problem) this.set({ phase: 'listening' });
    else await this.respond(text);
  }

  stopTalking(): void {
    if (!this.listening) return;
    this.listening.stop();
    this.set({ recording: false, level: 0, phase: 'thinking' });
  }

  async type(text: string): Promise<void> {
    if (this.snapshot.phase === 'speaking') this.interrupt();
    if (this.snapshot.phase !== 'listening' || this.listening || !text.trim()) return;
    await this.respond(text.trim().slice(0, 600));
  }

  interrupt(): void {
    this.speech?.abort();
    if (this.snapshot.phase === 'speaking' && !this.snapshot.state.ended) this.set({ phase: 'listening' });
  }

  hangUp(): void {
    if (this.over) return;
    // If the customer had already agreed or hung up, keep that ending.
    const { state } = this.snapshot;
    this.finish(state.ended ? state : { ...state, ended: 'student_hung_up' });
  }

  /** Stops everything without recording a result, e.g. when the student leaves the page. */
  dispose(): void {
    clearInterval(this.clock);
    this.call.abort();
    this.speech?.abort();
  }

  private get over() {
    return this.call.signal.aborted;
  }

  private async respond(text: string): Promise<void> {
    const { persona, locale, llm } = this.deps;
    const { lines, state } = this.snapshot;
    this.set({ phase: 'thinking' });
    let turn;
    const line: Line = { id: this.nextId++, speaker: 'rep', text };
    if (text) this.set({ lines: [...lines, line] });
    try {
      turn = await takeTurn({ text, history: lines, state, persona, locale, llm, signal: this.call.signal });
    } catch (error) {
      if (this.over) return;
      throw error;
    }
    if (this.over) return;
    if (text) this.set({ lines: [...lines, { ...line, moment: turn.moment }] });
    this.set({ state: turn.state, scripted: this.snapshot.scripted || (!!text && turn.source === 'scripted') });
    await this.say(turn.reply);
    if (this.over) return;
    if (turn.state.ended) this.finish(turn.state);
    else if (this.outOfTime) await this.runOut();
    else this.set({ phase: 'listening' });
  }

  private async say(text: string): Promise<void> {
    const { engine, persona, locale } = this.deps;
    const speech = new AbortController();
    this.speech = speech;
    this.set({
      phase: 'speaking',
      lines: [...this.snapshot.lines, { id: this.nextId++, speaker: 'customer', text }],
    });
    await engine.speak(text, { locale, voice: { ...persona.voice, gender: persona.gender }, signal: speech.signal });
    if (this.speech === speech) this.speech = null;
  }

  private get outOfTime() {
    return this.snapshot.seconds >= (this.deps.limitSec ?? CALL_LIMIT_SEC);
  }

  private tick(): void {
    this.set({ seconds: this.snapshot.seconds + 1 });
    // Only cut in when nobody is mid-sentence; otherwise respond() ends the call after this exchange.
    if (this.outOfTime && this.snapshot.phase === 'listening' && !this.listening) void this.runOut();
  }

  private async runOut(): Promise<void> {
    await this.say(this.deps.persona.lines.timeUp[this.deps.locale]);
    if (!this.over) this.finish({ ...this.snapshot.state, ended: 'time_up' });
  }

  private finish(state: CallState): void {
    this.dispose();
    this.set({ phase: 'ended', recording: false, partial: '', level: 0, state });
  }

  private set(patch: Partial<CallSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((l) => l());
  }
}
