import { Buffer } from 'node:buffer';
import { endianness } from 'node:os';
import { open } from 'node:fs/promises';

export async function writeWav(path, pcm, sampleRate) {
  if (!(pcm instanceof Float32Array) || pcm.length % 2 !== 0) {
    throw new TypeError('Expected interleaved stereo Float32Array samples.');
  }
  if (!Number.isInteger(sampleRate) || sampleRate <= 0 || sampleRate > 0x1fffffff) {
    throw new RangeError('Expected a positive integer PCM sample rate.');
  }
  const size = pcm.byteLength;
  const header = Buffer.alloc(58);
  if (size + header.length - 8 > 0xffffffff) {
    throw new RangeError('The sample data exceeds the RIFF WAV file size limit.');
  }
  header.write('RIFF',0);
  header.writeUInt32LE(size+header.length-8,4);
  header.write('WAVEfmt ',8);
  header.writeUInt32LE(18,16);
  header.writeUInt16LE(3,20); // WAVE_FORMAT_IEEE_FLOAT
  header.writeUInt16LE(2,22);
  header.writeUInt32LE(sampleRate,24);
  header.writeUInt32LE(sampleRate*8,28);
  header.writeUInt16LE(8,32);
  header.writeUInt16LE(32,34);
  header.write('fact',38);
  header.writeUInt32LE(4,42);
  header.writeUInt32LE(pcm.length/2,46);
  header.write('data',50);
  header.writeUInt32LE(size,54);

  const file = await open(path, 'w');
  try {
    await file.writeFile(header);
    if (endianness() === 'LE') {
      await file.writeFile(Buffer.from(pcm.buffer,pcm.byteOffset,size));
    } else {
      const samples = Buffer.allocUnsafe(size);
      for(let i=0;i<pcm.length;i++)samples.writeFloatLE(pcm[i],i*4);
      await file.writeFile(samples);
    }
  } finally {
    await file.close();
  }
}
