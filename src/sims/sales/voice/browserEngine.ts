import type { Locale } from '@/contracts';
import { closeMic, meter, openMic } from './mic';
import { VoiceError, type Listening, type SpeakVoice, type VoiceEngine } from './types';

// Minimal types: SpeechRecognition is missing from TypeScript's DOM library.
interface RecognitionResult {
  readonly isFinal: boolean;
  readonly 0: { transcript: string };
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<RecognitionResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionClass = new () => Recognition;

const tags: Record<Locale, string> = { en: 'en-IN', hi: 'hi-IN' };

export function recognitionClass(): RecognitionClass | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as Record<string, RecognitionClass | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Tier 1: the browser's own speech recognition and voice. Free, no keys. */
export function createBrowserEngine(): VoiceEngine {
  const Recognizer = recognitionClass();
  return {
    id: 'browser',
    canListen: !!Recognizer,
    listen: (opts) => (Recognizer ? listen(new Recognizer(), opts) : rejected(new VoiceError('unsupported'))),
    speak: speakWithBrowser,
  };
}

function rejected(error: VoiceError): Listening {
  return { stop() {}, result: Promise.reject(error) };
}

function listen(recognition: Recognition, { locale, signal, onPartial, onLevel }: Parameters<VoiceEngine['listen']>[0]): Listening {
  let text = '';
  let stopMeter: (() => void) | undefined;
  let over = false;
  let stopListening = () => {};
  let giveUp: ReturnType<typeof setTimeout> | undefined;

  const result = new Promise<string>((resolve, reject) => {
    let problem: VoiceError | null = null;
    const finish = () => {
      if (over) return;
      over = true;
      clearTimeout(giveUp);
      stopMeter?.();
      if (problem && !text) reject(problem);
      else resolve(text.trim());
    };
    recognition.lang = tags[locale];
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (e) => {
      text = Array.from(e.results, (r) => r[0].transcript.trim()).join(' ');
      onPartial?.(text);
    };
    recognition.onerror = ({ error }) => {
      if (error === 'not-allowed' || error === 'service-not-allowed') problem = new VoiceError('blocked');
      else if (error === 'audio-capture') problem = new VoiceError('no_mic');
      else if (error === 'network') problem = new VoiceError('network');
      else if (error === 'language-not-supported') problem = new VoiceError('unsupported');
      // 'no-speech' and 'aborted' simply end with whatever was heard.
    };
    recognition.onend = finish;
    signal.addEventListener('abort', () => {
      recognition.abort();
      finish();
    });
    try {
      recognition.start();
    } catch {
      problem = new VoiceError('failed');
      finish();
    }
    stopListening = () => {
      recognition.stop();
      // Chrome sometimes never sends 'end'. Don't leave the caller waiting.
      giveUp ??= setTimeout(finish, 2500);
    };
  });

  // Sharing the mic with speech recognition fails on phones, so level bars are desktop only.
  if (onLevel && !matchMedia('(pointer: coarse)').matches) {
    openMic().then(
      (stream) => {
        if (over) return closeMic(stream);
        const stopLevels = meter(stream, onLevel);
        stopMeter = () => {
          stopLevels();
          closeMic(stream);
        };
      },
      () => {}, // the bars are decoration; recognition reports real mic problems
    );
  }
  return { stop: () => stopListening(), result };
}
const MALE = /rishi|aman|male|ravi|hemant|prabhat|madhur/i;
const FEMALE = /lekha|tara|veena|female|heera|kalpana|neerja|swara|isha/i;

export function pickVoice(voices: SpeechSynthesisVoice[], locale: Locale, gender: SpeakVoice['gender']) {
  const norm = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase();
  const exact = voices.filter((v) => norm(v) === tags[locale].toLowerCase());
  const pool = exact.length ? exact : voices.filter((v) => norm(v).startsWith(locale));
  const isFemale = (v: SpeechSynthesisVoice) => FEMALE.test(v.name);
  const isMale = (v: SpeechSynthesisVoice) => MALE.test(v.name) && !isFemale(v);
  return pool.find(gender === 'male' ? isMale : isFemale) ?? pool[0] ?? null;
}

let voicesReady: Promise<SpeechSynthesisVoice[]> | undefined;
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  voicesReady ??= new Promise((resolve) => {
    const now = speechSynthesis.getVoices();
    if (now.length) return resolve(now);
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1000);
  });
  return voicesReady;
}

export async function speakWithBrowser(
  text: string,
  { locale, voice, signal, onStart }: Parameters<VoiceEngine['speak']>[1],
): Promise<void> {
  if (typeof speechSynthesis === 'undefined') return readingPause(text, signal);
  const chosen = pickVoice(await loadVoices(), locale, voice.gender);
  if (signal.aborted) return;
  let heard = false;
  await new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = tags[locale];
    if (chosen) utterance.voice = chosen;
    // Macs have only a female Hindi voice, so a lower pitch has to stand in for a man.
    utterance.pitch = voice.gender === 'male' && chosen && FEMALE.test(chosen.name) ? 0.6 : voice.pitch;
    utterance.rate = voice.rate;
    // Chrome can drop the 'end' event; this keeps a call from freezing.
    const limit = setTimeout(done, 4000 + text.length * 130);
    function done() {
      clearTimeout(limit);
      signal.removeEventListener('abort', cancel);
      resolve();
    }
    function cancel() {
      speechSynthesis.cancel();
      done();
    }
    utterance.onstart = () => {
      heard = true;
      onStart?.();
    };
    utterance.onend = done;
    utterance.onerror = done;
    signal.addEventListener('abort', cancel);
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  });
  // Some browsers refuse or skip speech and still report that it ended.
  if (!heard && !signal.aborted) await readingPause(text, signal);
}

/** With no voice at all, give the student time to read the line before their turn. */
function readingPause(text: string, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, 600 + text.length * 35);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}
