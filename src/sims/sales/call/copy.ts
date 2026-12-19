import type { Locale } from '@/contracts';
import type { Persona } from '../types';
import type { VoiceProblem } from '../voice/types';
import type { CallState } from './rules';
import type { Phase } from './controller';

/** Every call state has words, so it never depends on colour or movement alone. */
export function phaseLabel(phase: Phase, persona: Persona, locale: Locale, time: string): string {
  const n = persona.firstName;
  const labels: Record<Phase, Record<Locale, string>> = {
    ringing: { en: `Calling ${n}…`, hi: `${n} को फ़ोन लग रहा है…` },
    listening: { en: 'Speak now', hi: 'अब बोलिए' },
    thinking: { en: `${n} is thinking…`, hi: `${n} सोच रहे हैं…` },
    speaking: { en: `${n} is speaking`, hi: `${n} बोल रहे हैं` },
    ended: { en: `Call ended · ${time}`, hi: `कॉल ख़त्म · ${time}` },
  };
  return labels[phase][locale];
}

export const problemText: Record<VoiceProblem, string> = {
  blocked: 'The microphone is blocked. Allow it from the icon next to the web address, or type below.',
  no_mic: 'No microphone found. Connect one, or type below.',
  network: 'Speech needs the internet and it isn’t answering. Try again, or type below.',
  unsupported: 'This browser can’t listen. Open this page in Chrome, or type below.',
  failed: 'The microphone stopped. Try again, or type below.',
};

/** One small nudge based on what hasn't happened yet. Never hands over the customer's secret. */
export function whisper(state: CallState, persona: Persona): string {
  if (state.turns === 0 && !state.introduced) return 'Say your name and that you are calling from Dukaan Khata.';
  if (state.objectionRaised && !state.objectionAnswered) return 'That was an objection. Stay calm and give one specific reason.';
  const missing = persona.facts.find((f) => !state.factsFound.includes(f.id));
  if (missing) return `Try asking about ${missing.topic}. Start with “how” or “what”.`;
  if (!state.objectionRaised) return 'Tell them how the app helps with a problem they told you about.';
  return `You have done the hard part. Ask for ${persona.goal.text}.`;
}

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
