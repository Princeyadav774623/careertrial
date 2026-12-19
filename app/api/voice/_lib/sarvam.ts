import 'server-only';

const BASE = 'https://api.sarvam.ai';

export const voiceReady = () => !!process.env.SARVAM_API_KEY;

export const languageCode = { en: 'en-IN', hi: 'hi-IN' } as const;

/** Calls the speech provider. Returns null on any failure; details go to the server log only. */
export async function sarvam<T>(path: string, init: { body: BodyInit; json?: boolean }, signal: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch(BASE + path, {
      method: 'POST',
      headers: {
        'api-subscription-key': process.env.SARVAM_API_KEY ?? '',
        ...(init.json ? { 'content-type': 'application/json' } : {}),
      },
      body: init.body,
      signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
    });
    if (!res.ok) {
      const code = await res.json().then((b) => b?.error?.code, () => undefined);
      console.error(`[voice] ${path} answered ${res.status} ${code ?? ''}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    if (!signal.aborted) console.error(`[voice] ${path} failed:`, error instanceof Error ? error.name : 'unknown');
    return null;
  }
}
