// POST /api/llm — the shared LLM route. The only place the API key lives (server-side).
import Anthropic, { CredentialsError } from '@anthropic-ai/sdk';
import type { LlmRequest, LlmResponse } from '@/src/contracts';


const MODEL = process.env.LLM_MODEL || 'claude-opus-5-5';
const RATE_PER_MIN = Number(process.env.LLM_RATE_LIMIT_PER_MIN || 20);
const MAX_MESSAGES = 30;
const MAX_CHARS = 12_000;

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

// Simple in-memory sliding window per student (or IP). Good enough for one server instance.
const hits = new Map<string, number[]>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= RATE_PER_MIN) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function validate(body: unknown): LlmRequest | string {
  if (!body || typeof body !== 'object') return 'Body must be JSON.';
  const b = body as Partial<LlmRequest>;
  if (typeof b.system !== 'string') return '`system` must be a string.';
  if (!Array.isArray(b.messages) || b.messages.length === 0) return '`messages` must be a non-empty array.';
  if (b.messages.length > MAX_MESSAGES) return `At most ${MAX_MESSAGES} messages.`;
  let total = b.system.length;
  for (const m of b.messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') {
      return 'Each message needs role "user" | "assistant" and string content.';
    }
    total += m.content.length;
  }
  if (b.messages[0].role !== 'user') return 'The first message must be from the user.';
  if (total > MAX_CHARS) return `Request too long (max ${MAX_CHARS} characters).`;
  return { system: b.system, messages: b.messages, json: !!b.json };
}

const JSON_RULE =
  '\n\nOutput format: reply with only one valid JSON value. No markdown fences, no text before or after it.';

async function complete(req: LlmRequest, extraUserNote?: string): Promise<string> {
  const messages: Anthropic.Beta.BetaMessageParam[] = req.messages.map((m) => ({ role: m.role, content: m.content }));
  if (extraUserNote) messages.push({ role: 'user', content: extraUserNote });

  const res = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: req.json ? req.system + JSON_RULE : req.system,
    messages,
    // Short, friendly replies for students: low effort keeps latency down.
    output_config: { effort: 'low' },
    // If a safety classifier declines, the API retries on a suitable fallback model in the same call.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });

  if (res.stop_reason === 'refusal') {
    return req.json ? '{}' : "Sorry, I can't help with that one. Try asking it a different way.";
  }
  return res.content
    .flatMap((b) => (b.type === 'text' ? [b.text] : []))
    .join('')
    .trim();
}

function stripFences(s: string): string {
  return s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
}
function isJson(s: string): boolean {
  try {
    JSON.parse(s);
    return true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const key = request.headers.get('x-student-id') || request.headers.get('x-forwarded-for') || 'anon';
  if (rateLimited(key)) {
    return Response.json({ error: 'Too many requests. Wait a minute and try again.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Body must be JSON.' }, { status: 400 });
  }
  const req = validate(body);
  if (typeof req === 'string') return Response.json({ error: req }, { status: 400 });

  try {
    let text = await complete(req);
    if (req.json) {
      text = stripFences(text);
      if (!isJson(text)) {
        // Retry once, as the contract says.
        text = stripFences(
          await complete(
            { ...req, messages: [...req.messages, { role: 'assistant', content: text }] },
            'That was not valid JSON. Reply again with only the valid JSON value.',
          ),
        );
        if (!isJson(text)) return Response.json({ error: 'Model did not return valid JSON.' }, { status: 502 });
      }
    }
    return Response.json({ text } satisfies LlmResponse);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'The AI is busy. Try again shortly.' }, { status: 429 });
    }
    if (err instanceof CredentialsError || err instanceof Anthropic.AuthenticationError) {
      console.error('[api/llm] auth error: set ANTHROPIC_API_KEY or run `ant auth login`');
      return Response.json({ error: 'AI is not configured on the server.' }, { status: 500 });
    }
    if (err instanceof Anthropic.APIError) {
      console.error('[api/llm] API error', err.status, err.message);
      return Response.json({ error: 'AI request failed.' }, { status: 502 });
    }
    console.error('[api/llm] unexpected', err);
    return Response.json({ error: 'AI is not available right now.' }, { status: 500 });
  }
}
