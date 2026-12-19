import { describe, expect, it } from 'vitest';
import { initialState, type CallState } from './call/rules';
import { LlmUnavailable, type LlmClient } from './llm';
import { personas } from './personas';
import { bandFor, scoreCall, scoreMessage } from './scoring';

const { ramesh } = personas;
const offline: LlmClient = { json: async () => Promise.reject(new LlmUnavailable()) };
const generous: LlmClient = {
  json: async (_r, schema) =>
    schema.parse({
      opening: { points: 15, why: 'x' },
      listening: { points: 20, why: 'x' },
      objection: { points: 20, why: 'x' },
    }),
};
const won: CallState = {
  ...initialState, turns: 7, factsFound: ['udhaar', 'stock'], openQuestions: 3, introduced: true, gaveReason: true,
  objectionRaised: true, objectionAnswered: true, askedForGoal: true, ended: 'goal',
};

describe('call score', () => {
  it('adds up to 100 for a perfect call', async () => {
    const card = await scoreCall({ lines: [{ id: 0, speaker: 'rep', text: 'hi' }], state: won, persona: ramesh, llm: generous });
    expect(card).toMatchObject({ score: 100, outcome: 'success' });
    expect(card.rows.reduce((n, r) => n + r.max, 0)).toBe(100);
  });
  it('caps a generous model by what really happened', async () => {
    const card = await scoreCall({
      lines: [{ id: 0, speaker: 'rep', text: 'hi' }],
      state: { ...initialState, ended: 'student_hung_up' }, persona: ramesh, llm: generous,
    });
    expect(card.score).toBeLessThanOrEqual(20);
    expect(card.outcome).toBe('fail');
  });
  it('gives no opening marks without a name or a reason', async () => {
    const lines = ['How do you keep records of customers who pay later?', 'Do you ever run out of stock?'].map(
      (text, id) => ({ id, speaker: 'rep' as const, text }),
    );
    const card = await scoreCall({ lines, state: won, persona: ramesh, llm: offline });
    expect(card.rows[0].points).toBe(0);
  });
  it('gives zero to a silent call', async () => {
    const card = await scoreCall({ lines: [], state: { ...initialState, ended: 'student_hung_up' }, persona: ramesh, llm: generous });
    expect(card.rows.find((r) => r.id === 'opening')?.points).toBe(0);
  });
});

describe('message score', () => {
  const at = (text: string) => scoreMessage({ text, persona: ramesh, llm: offline });
  it('uses the bands from the spec', () => {
    expect([39, 40, 70, 71].map(bandFor)).toEqual(['ignored', 'unsure', 'unsure', 'interested']);
  });
  it('rewards a personal, useful, short message with an ask', async () => {
    const m = await at('Namaste Ramesh ji, your kirana is busiest in the evening. Dukaan Khata makes billing faster. Can we talk for 5 minutes tomorrow?');
    expect(m.band).toBe('interested');
  });
  it('raises the doubt on a half-good message and ignores a bad one', async () => {
    expect((await at('Hello Ramesh ji, our app makes billing faster for every shop.')).band).toBe('unsure');
    const bad = await at('buy app');
    expect(bad).toMatchObject({ band: 'ignored', reply: null });
  });
});
