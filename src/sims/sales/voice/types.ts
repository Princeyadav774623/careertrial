import type { Locale } from '@/contracts';

export type VoiceProblem = 'blocked' | 'no_mic' | 'network' | 'unsupported' | 'failed';

export class VoiceError extends Error {
  override name = 'VoiceError';
  constructor(readonly problem: VoiceProblem) {
    super(problem);
  }
}

export interface SpeakVoice {
  gender: 'male' | 'female';
  speaker: string;
  pitch: number;
  rate: number;
}

export interface Listening {
  /** Stop recording and turn what was said into text. */
  stop(): void;
  /** The final text, or '' if nothing was heard. Rejects with VoiceError. */
  result: Promise<string>;
}

/** One interface for both tiers, so the call screen never knows which one is running. */
export interface VoiceEngine {
  readonly id: 'browser' | 'natural' | 'text';
  readonly canListen: boolean;
  listen(opts: {
    locale: Locale;
    signal: AbortSignal;
    onPartial?(text: string): void;
    onLevel?(level: number): void;
  }): Listening;
  /** Resolves when the audio ends or is cancelled. Never rejects: the transcript always shows the words. */
  speak(text: string, opts: { locale: Locale; voice: SpeakVoice; signal: AbortSignal; onStart?(): void }): Promise<void>;
}
