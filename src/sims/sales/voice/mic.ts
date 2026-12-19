import { VoiceError } from './types';

export async function openMic(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new VoiceError('unsupported');
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });
  } catch (error) {
    const name = error instanceof DOMException ? error.name : '';
    throw new VoiceError(name === 'NotAllowedError' ? 'blocked' : name === 'NotFoundError' ? 'no_mic' : 'failed');
  }
}

/** Reports loudness from 0 to 1 about 15 times a second. Returns a function that stops it. */
export function meter(stream: MediaStream, onLevel: (level: number) => void): () => void {
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  const timer = setInterval(() => {
    analyser.getByteTimeDomainData(samples);
    let sum = 0;
    for (const s of samples) sum += ((s - 128) / 128) ** 2;
    onLevel(Math.min(1, Math.sqrt(sum / samples.length) * 5));
  }, 66);
  return () => {
    clearInterval(timer);
    onLevel(0);
    void context.close().catch(() => {});
  };
}

export const closeMic = (stream: MediaStream) => stream.getTracks().forEach((t) => t.stop());
