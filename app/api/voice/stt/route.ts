import { fail, guard } from '../_lib/guard';
import { languageCode, sarvam, voiceReady } from '../_lib/sarvam';

const MAX_BYTES = 2_000_000; // about 30 s of opus with plenty of room
const KEYTERMS = ['Dukaan Khata', 'udhaar', 'kirana', 'demo', 'billing', 'stock', 'free trial'];

/** Speech to text. The audio is passed on and never written anywhere. */
export async function POST(request: Request) {
  const blocked = guard(request, 'stt', 40);
  if (blocked) return blocked;
  if (!voiceReady()) return fail(503, 'not_configured');
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES + 10_000) return fail(413, 'too_large');

  const form = await request.formData().catch(() => null);
  const audio = form?.get('audio');
  const locale = form?.get('locale');
  if (!(audio instanceof File) || (locale !== 'en' && locale !== 'hi')) return fail(400, 'bad_request');
  if (!audio.type.startsWith('audio/') || audio.size === 0) return fail(400, 'bad_audio');
  if (audio.size > MAX_BYTES) return fail(413, 'too_large');

  const body = new FormData();
  body.set('file', audio, audio.type.includes('mp4') ? 'speech.mp4' : 'speech.webm');
  body.set('model', 'saaras:v4');
  body.set('mode', 'codemix');
  body.set('language_code', languageCode[locale]);
  body.set('keyterms', JSON.stringify(KEYTERMS));

  const result = await sarvam<{ transcript?: string }>('/speech-to-text', { body }, request.signal);
  if (!result) return fail(502, 'speech_failed');
  return Response.json({ text: (result.transcript ?? '').trim() }, { headers: { 'cache-control': 'no-store' } });
}
