import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LlmUnavailable, type LlmClient } from '../llm';
import { personas } from '../personas';
import { VoiceError, type VoiceEngine } from '../voice/types';
import { CallController } from './controller';

const offline: LlmClient = { json: async () => Promise.reject(new LlmUnavailable()) };

function fakeEngine(speakMs = 100) {
  const heard: { resolve(t: string): void; reject(e: unknown): void }[] = [];
  const spoken: string[] = [];
  const engine: VoiceEngine = {
    id: 'browser',
    canListen: true,
    listen: () => ({ stop() {}, result: new Promise((resolve, reject) => heard.push({ resolve, reject })) }),
    speak: (text, { signal }) => {
      spoken.push(text);
      return new Promise((resolve) => {
        const t = setTimeout(resolve, speakMs);
        signal.addEventListener('abort', () => (clearTimeout(t), resolve()));
      });
    },
  };
  return { engine, heard, spoken };
}
const make = (opts: { limitSec?: number; speakMs?: number; llm?: LlmClient } = {}) => {
  const voice = fakeEngine(opts.speakMs);
  const call = new CallController({
    persona: personas.ramesh, locale: 'en', engine: voice.engine, llm: opts.llm ?? offline, limitSec: opts.limitSec,
  });
  return { call, ...voice };
};

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

async function connected(opts?: Parameters<typeof make>[0]) {
  const all = make(opts);
  void all.call.start();
  await vi.advanceTimersByTimeAsync(2600);
  return all;
}

describe('call controller', () => {
  it('rings, greets, then waits for the student', async () => {
    const { call, spoken } = make();
    void call.start();
    expect(call.getSnapshot().phase).toBe('ringing');
    await vi.advanceTimersByTimeAsync(2450);
    expect(call.getSnapshot().phase).toBe('speaking');
    await vi.advanceTimersByTimeAsync(200);
    expect(call.getSnapshot().phase).toBe('listening');
    expect(spoken).toEqual([personas.ramesh.lines.greeting.en]);
  });
  it('turns speech into a reply', async () => {
    const { call, heard } = await connected();
    void call.talk();
    expect(call.getSnapshot().recording).toBe(true);
    call.stopTalking();
    heard[0].resolve('How do you track customers who pay later?');
    await vi.advanceTimersByTimeAsync(10);
    expect(call.getSnapshot().state.factsFound).toEqual(['udhaar']);
    expect(call.getSnapshot().lines[1].moment).toMatch(/Good question/);
    await vi.advanceTimersByTimeAsync(200);
    expect(call.getSnapshot().phase).toBe('listening');
  });
  it('reports a blocked mic and still accepts typing', async () => {
    const { call, heard } = await connected();
    void call.talk();
    heard[0].reject(new VoiceError('blocked'));
    await vi.advanceTimersByTimeAsync(10);
    expect(call.getSnapshot()).toMatchObject({ problem: 'blocked', phase: 'listening' });
    void call.type('Hello, I am Asha');
    await vi.advanceTimersByTimeAsync(200);
    expect(call.getSnapshot().state.introduced).toBe(true);
  });
  it('lets the student interrupt', async () => {
    const { call } = await connected({ speakMs: 10_000 });
    expect(call.getSnapshot().phase).toBe('speaking');
    await call.talk();
    expect(call.getSnapshot().phase).toBe('listening');
  });
  it('stays silent after hanging up while the AI is thinking', async () => {
    let answer: (v: unknown) => void = () => {};
    const llm: LlmClient = { json: () => new Promise((r) => (answer = r as never)) };
    const { call, spoken } = await connected({ llm });
    void call.type('Hello there');
    expect(call.getSnapshot().phase).toBe('thinking');
    call.hangUp();
    answer({ reply: 'too late' });
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken).toHaveLength(1);
    expect(call.getSnapshot()).toMatchObject({ phase: 'ended', state: { ended: 'student_hung_up' } });
  });
  it('ends politely at the time limit', async () => {
    const { call, spoken } = await connected({ limitSec: 5 });
    await vi.advanceTimersByTimeAsync(6000);
    expect(spoken.at(-1)).toBe(personas.ramesh.lines.timeUp.en);
    expect(call.getSnapshot().state.ended).toBe('time_up');
  });
  it('keeps a won call won if the student hangs up during the goodbye', async () => {
    const { call } = await connected();
    for (const text of [
      'How do you keep track of customers who pay later?',
      'Do you run out of stock?',
      'I see',
      'It is easy, ten minutes. Can I show you a demo tomorrow?',
    ]) {
      void call.type(text);
      await vi.advanceTimersByTimeAsync(text.includes('demo') ? 20 : 200);
    }
    expect(call.getSnapshot().phase).toBe('speaking');
    call.hangUp();
    expect(call.getSnapshot().state.ended).toBe('goal');
  });
});
