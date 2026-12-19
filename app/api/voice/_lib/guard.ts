/** Shared checks for routes that spend money: same site only, limited per visitor, JSON errors. */
const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

export function fail(status: number, error: string): Response {
  return Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } });
}

export function guard(request: Request, name: string, perMinute: number): Response | null {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return fail(403, 'wrong_origin');

  // In-memory, per server instance. Enough for a demo; use a shared store for a real launch.
  const visitor = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const key = `${name}:${visitor}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= perMinute) return fail(429, 'too_many_requests');
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] >= WINDOW_MS) hits.delete(k);
  return null;
}
