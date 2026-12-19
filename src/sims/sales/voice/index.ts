import { createApiEngine } from './apiEngine';
import { createBrowserEngine } from './browserEngine';
import type { VoiceEngine } from './types';

/** Natural voice when the server has a key, otherwise the browser's own. Typing always works. */
export async function chooseEngine(): Promise<VoiceEngine> {
  const status = await fetch('/api/voice/status', { signal: AbortSignal.timeout(3000) })
    .then((r) => (r.ok ? (r.json() as Promise<{ stt: boolean; tts: boolean }>) : null))
    .catch(() => null);
  const browser = createBrowserEngine();
  if (!status) return browser;
  const natural = createApiEngine();
  if (status.stt && status.tts && natural.canListen) return natural;
  return browser;
}

export * from './types';
