import { describe, expect, it, vi } from 'vitest';
import { createLlmClient, LlmUnavailable, type LlmClient } from '../llm';
import { personas } from '../personas';
import type { Line } from '../types';
import { systemPrompt, takeTurn } from './customer';
import { applyTurn, initialState, planTurn, type CallState } from './rules';
import { readSignals } from './signals';

const { ramesh, vikram, farida } = personas;
const offline: LlmClient = { json: async () => Promise.reject(new LlmUnavailable()) };
const replies = (...answers: object[]): LlmClient & { calls: string[] } => {
  const calls: string[] = [];
  return { calls, json: async (req, schema) => (calls.push(req.system), schema.parse(answers.shift())) };
};

async function play(persona: typeof ramesh, texts: string[], llm: LlmClient = offline, locale: 'en' | 'hi' = 'en') {
  let state = initialState;
  const history: Line[] = [];
  const out: string[] = [];
  for (const text of texts) {
    const turn = await takeTurn({ text, history: [...history], state, persona, locale, llm });
    history.push({ id: history.length, speaker: 'rep', text }, { id: history.length + 1, speaker: 'customer', text: turn.reply });
    out.push(turn.reply);
    state = turn.state;
    if (state.ended) break;
  }
  return { state, out };
}

describe('reading the student', () => {
  it('does not unlock the udhaar secret from the product name', () => {
    const s = readSignals('Hello, I am Asha calling from Dukaan Khata, do you have two minutes?', ramesh);
    expect(s.topics).toEqual([]);
    expect(s).toMatchObject({ introduced: true, gaveReason: true });
    expect(readSignals('क्या आप दुकान खाता के बारे में जानते हैं?', ramesh).topics).toEqual([]);
  });
  it.each([
    ['How do you keep track of customers who pay later?', 'udhaar'],
    ['Aap udhaar ka hisaab kaise rakhte ho?', 'udhaar'],
    ['आप उधार का हिसाब कैसे रखते हैं', 'udhaar'],
    ['Do you ever run out of things', 'stock'],
    ['क्या कभी सामान खत्म हो जाता है', 'stock'],
  ])('finds the topic in "%s"', (text, id) => expect(readSignals(text, ramesh).topics).toContain(id));
  it('does not count a pitch or a statement as a question', () => {
    expect(readSignals('Our app can manage your stock, are you interested in it?', ramesh).topics).toEqual([]);
    expect(readSignals('Stock is important for shops.', ramesh).topics).toEqual([]);
  });
  it('separates rude lines from normal ones', () => {
    expect(readSignals('you have to buy it now', ramesh).rude).toBe(true);
    expect(readSignals('Do you have to write it all by hand?', ramesh).rude).toBe(false);
    expect(readSignals('आप चुपचाप काम करते हैं?', ramesh).rude).toBe(false);
  });
});

describe('rules of the call', () => {
  it('never lets the customer agree before two problems, the objection and an ask', () => {
    const flags = [false, true];
    for (const facts of [[], ['udhaar'], ['udhaar', 'stock']])
      for (const objectionRaised of flags)
        for (const objectionAnswered of flags)
          for (const askedForGoal of flags) {
            if (objectionAnswered && !objectionRaised) continue; // can't happen: answers count only after it is raised
            const state: CallState = { ...initialState, factsFound: facts, objectionRaised, objectionAnswered, askedForGoal };
            const s = readSignals('okay', ramesh);
            const next = applyTurn(state, s, planTurn(state, s, ramesh), {}, true);
            const ready = facts.length === 2 && objectionRaised && objectionAnswered && askedForGoal;
            expect(next.ended === 'goal').toBe(ready);
          }
  });
});

describe('a full call with no AI', () => {
  const good = [
    'Hello, my name is Asha, I am calling from Dukaan Khata about billing.',
    'How is your day going?',
    'How do you keep records of customers who pay later?',
    'Do you ever run out of stock?',
    'That sounds hard.',
    'It is easy, I can teach your son in ten minutes.',
    'Can I show you a 15 minute demo tomorrow?',
  ];
  it('can be won with Ramesh', async () => {
    const { state, out } = await play(ramesh, good);
    expect(state.ended).toBe('goal');
    expect(out).toContain(ramesh.objection.line.en);
    expect(out.at(-1)).toBe(ramesh.goal.yes.en);
  });
  it('can be won in Hindi', async () => {
    const { state } = await play(
      ramesh,
      [
        'नमस्ते, मेरा नाम आशा है, मैं दुकान खाता से बोल रही हूँ',
        'आप उधार का हिसाब कैसे रखते हैं',
        'क्या कभी सामान खत्म हो जाता है',
        'अच्छा समझ गई',
        'यह बहुत आसान है, मैं दस मिनट में सिखा दूँगी',
        'क्या मैं कल आपको डेमो दिखा सकती हूँ',
      ],
      offline,
      'hi',
    );
    expect(state.ended).toBe('goal');
  });
  it('can be won with Vikram and Farida', async () => {
    const v = await play(vikram, [
      'Hello, I am Asha from Dukaan Khata, calling about billing.',
      'How much do you pay every month?',
      'What does your staff find difficult?',
      'I understand.',
      'You can try it side by side at one counter with no risk. Can we start a free trial?',
    ]);
    expect(v.state.ended).toBe('goal');
    const f = await play(farida, [
      'Hello, I am Asha from Dukaan Khata.',
      'What worries you about using an app?',
      'How do you check expiry dates?',
      'I see.',
      'I will find out exactly where it is stored and confirm. Can I show you a demo?',
    ]);
    expect(f.state.ended).toBe('goal');
  });
  it('hangs up after two rude lines', async () => {
    const { state, out } = await play(ramesh, ['You must buy it now', 'You are stupid', 'hello']);
    expect(state.ended).toBe('customer_hung_up');
    expect(out).toHaveLength(2);
  });
  it('asks again when nothing was heard', async () => {
    const { state } = await play(ramesh, ['  ']);
    expect(state.turns).toBe(0);
  });
});

describe('a call with AI', () => {
  it('never puts an unfound secret in the prompt', () => {
    for (const p of Object.values(personas)) {
      const prompt = systemPrompt(p, 'en', initialState, planTurn(initialState, readSignals('hello', p), p));
      for (const f of p.facts) expect(prompt).not.toContain(f.detail);
    }
  });
  it('overrules an early yes', async () => {
    const llm = replies({ reply: 'Yes! Come tomorrow!', agreed: true });
    const { state, out } = await play(ramesh, ['Give me a demo'], llm);
    expect(state.ended).toBeNull();
    expect(out[0]).toBe(ramesh.lines.notYet.en);
  });
  it('unlocks a secret the keyword check missed, with a second request', async () => {
    const llm = replies({ reply: 'Hmm.', askedAbout: 'udhaar' }, { reply: 'One hour every night!' });
    const { state, out } = await play(ramesh, ['What happens when a regular says kal dunga?'], llm);
    expect(state.factsFound).toEqual(['udhaar']);
    expect(out[0]).toBe('One hour every night!');
    expect(llm.calls[0]).not.toContain(ramesh.facts[0].detail);
    expect(llm.calls[1]).toContain(ramesh.facts[0].detail);
  });
  it('ignores an unknown fact id', async () => {
    const { state } = await play(ramesh, ['How is the weather?'], replies({ reply: 'Fine.', askedAbout: 'bank_pin' }));
    expect(state.factsFound).toEqual([]);
  });
});

describe('AI client', () => {
  const schema = { parse: (x: unknown) => x } as never;
  const res = (status: number, text = '{}') => new Response(JSON.stringify({ text }), { status });
  it('retries bad JSON once', async () => {
    const f = vi.fn().mockResolvedValueOnce(res(200, 'oops')).mockResolvedValueOnce(res(200, '{"a":1}'));
    await expect(createLlmClient(f).json({ system: '', messages: [] }, schema)).resolves.toEqual({ a: 1 });
  });
  it('stops asking for a minute once the route says it is not set up', async () => {
    let t = 0;
    const f = vi.fn().mockImplementation(async () => res(503));
    const c = createLlmClient(f, () => t);
    await expect(c.json({ system: '', messages: [] }, schema)).rejects.toThrow(LlmUnavailable);
    await expect(c.json({ system: '', messages: [] }, schema)).rejects.toThrow(LlmUnavailable);
    expect(f).toHaveBeenCalledTimes(1);
    t = 61_000;
    await expect(c.json({ system: '', messages: [] }, schema)).rejects.toThrow(LlmUnavailable);
    expect(f).toHaveBeenCalledTimes(2);
  });
});
