import type { z } from 'zod';
import type { LlmRequest, LlmResponse } from '@/contracts';

/** Thrown when the shared AI route can't answer. Callers fall back to scripted behaviour. */
export class LlmUnavailable extends Error {
  override name = 'LlmUnavailable';
}

export interface LlmClient {
  json<T>(req: Omit<LlmRequest, 'json'>, schema: z.ZodType<T>, opts?: { signal?: AbortSignal; timeoutMs?: number }): Promise<T>;
}

const RETRY_AFTER_MS = 60_000;

export function createLlmClient(fetchImpl: typeof fetch = (...args) => fetch(...args), now = () => Date.now()): LlmClient {
  // After "not configured" or repeated failure, stop asking for a minute so a live call never stalls.
  let downUntil = 0;

  async function once(req: LlmRequest, signal: AbortSignal): Promise<string> {
    const res = await fetchImpl('/api/llm', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req),
      signal,
    });
    if (res.status === 503) downUntil = now() + RETRY_AFTER_MS;
    if (!res.ok) throw new LlmUnavailable(`AI route answered ${res.status}`);
    return ((await res.json()) as LlmResponse).text;
  }

  return {
    async json(req, schema, { signal, timeoutMs = 12_000 } = {}) {
      if (now() < downUntil) throw new LlmUnavailable('AI is not available');
      const timeout = AbortSignal.timeout(timeoutMs);
      const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
      let lastError: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          return schema.parse(JSON.parse(await once({ ...req, json: true }, combined)));
        } catch (error) {
          signal?.throwIfAborted();
          lastError = error;
          if (timeout.aborted || now() < downUntil) break;
        }
      }
      if (timeout.aborted) downUntil = now() + RETRY_AFTER_MS / 4;
      throw lastError instanceof LlmUnavailable ? lastError : new LlmUnavailable('AI gave no usable answer');
    },
  };
}
