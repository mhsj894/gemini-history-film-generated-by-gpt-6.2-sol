import { SAMPLE_RATE, synthesizeTrack } from '../../audio/synth.mjs';

self.addEventListener('message', () => {
  try {
    const pcm = synthesizeTrack(SAMPLE_RATE);
    self.postMessage({ pcm, sampleRate: SAMPLE_RATE }, [pcm.buffer]);
  } catch (error) {
    self.postMessage({ error: error.message });
  }
}, { once: true });
