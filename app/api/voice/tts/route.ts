import { z } from 'zod';
import { fail, guard } from '../_lib/guard';
import { languageCode, sarvam, voiceReady } from '../_lib/sarvam';

const bodySchema = z.object({
  text: z.string().trim().min(1).max(700),
  locale: z.enum(['en', 'hi']),
  speaker: z.enum(['anand', 'roopa', 'vijay']),
  pace: z.number().min(0.7).max(1.3).default(1),
});

/** Text to speech for the three shop owners only. */
export async function POST(request: Request) {
  const blocked = guard(request, 'tts', 40);
  if (blocked) return blocked;
  if (!voiceReady()) return fail(503, 'not_configured');

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, 'bad_request');
  const { text, locale, speaker, pace } = parsed.data;

  const result = await sarvam<{ audios?: string[] }>(
    '/text-to-speech',
    {
      json: true,
      body: JSON.stringify({
        text,
        language_code: languageCode[locale],
        model: 'bulbul:v3',
        speaker,
        pace,
        output_audio_codec: 'mp3',
      }),
    },
    request.signal,
  );
  if (!result?.audios?.length) return fail(502, 'speech_failed');
  return new Response(Buffer.from(result.audios.join(''), 'base64'), {
    headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' },
  });
}
