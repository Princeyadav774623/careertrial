import { connection } from 'next/server';
import { voiceReady } from '../_lib/sarvam';

/** Tells the browser whether natural voice is set up, so it can pick a tier before the call. */
export async function GET() {
  await connection(); // read the key when asked, not at build time
  const ready = voiceReady();
  return Response.json({ stt: ready, tts: ready }, { headers: { 'cache-control': 'no-store' } });
}
