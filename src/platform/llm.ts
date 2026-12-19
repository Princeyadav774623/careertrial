'use client';
import type { LlmRequest, LlmResponse } from '@/src/contracts';
import { store } from './store';

export async function callLlm(req: LlmRequest, signal?: AbortSignal): Promise<string> {
  const res = await fetch('/api/llm', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-student-id': store.getStudent()?.id ?? 'anon' },
    body: JSON.stringify(req),
    signal,
  });
  const data = (await res.json().catch(() => ({}))) as Partial<LlmResponse> & { error?: string };
  if (!res.ok || typeof data.text !== 'string') throw new Error(data.error || `LLM request failed (${res.status})`);
  return data.text;
}
