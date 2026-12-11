import { spawn } from 'node:child_process';
import { access } from 'node:fs/promises';
import { finished } from 'node:stream/promises';
import { join } from 'node:path';
import { ROOT } from './serve.mjs';

export function ffmpegProcess(command, args) {
  const child = spawn(command, ['-hide_banner', ...args], {
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let stderr = '';
  let stdout = '';
  child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-28000); });
  child.stdout.on('data', chunk => { stdout = (stdout + chunk).slice(-28000); });
  // A failed FFmpeg may close stdin while we are still producing frames.
  child.stdin.on('error', () => {});
  const result = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`FFmpeg exited with code ${code}\n${stderr}`));
    });
  });
  result.catch(() => {});
  return { child, result };
}

export async function ffmpeg(command, args) {
  const { child, result } = ffmpegProcess(command, args);
  child.stdin.end();
  return result;
}

const videoOptions = {
  libx264: ['-preset', 'veryfast', '-crf', '16', '-threads', '2'],
  libopenh264: ['-b:v', '18M', '-maxrate', '28M', '-threads', '2'],
};

export async function findEncoder(width, height, fps) {
  let packaged;
  try {
    packaged = (await import('ffmpeg-static')).default;
  } catch {
    // The system executable remains available when this optional binary is absent.
  }
  const projectBinary = join(ROOT, '.tmp', 'ffmpeg-static', process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
  const local = await access(projectBinary).then(() => projectBinary, () => undefined);
  const candidates = [...new Set([process.env.FILM_FFMPEG, packaged, local, 'ffmpeg'].filter(Boolean))];
  const errors = [];
  for (const name of Object.keys(videoOptions)) {
    for (const command of candidates) {
      try {
        await ffmpeg(command, [
          '-loglevel', 'error', '-f', 'lavfi', '-i', `color=size=${width}x${height}:rate=${fps}`,
          '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
          '-t', '0.15', '-c:v', name, ...videoOptions[name], '-pix_fmt', 'yuv420p',
          '-c:a', 'aac', '-f', 'matroska', 'pipe:1',
        ]);
        return { command, name, options: videoOptions[name] };
      } catch (error) {
        errors.push(`${command} / ${name}: ${error.message.split(/\r?\n/).slice(0, 2).join(' ')}`);
      }
    }
  }
  throw new Error(`No working H.264 and AAC combination. Install FFmpeg or set FILM_FFMPEG.\n${errors.join('\n')}`);
}

export async function writeFrames(encoder, path, fps, frames) {
  const { child, result } = ffmpegProcess(encoder.command, [
    '-loglevel', 'error', '-xerror', '-nostdin', '-y',
    '-threads', '1', '-filter_threads', '1', '-f', 'image2pipe', '-framerate', String(fps),
    '-vcodec', 'mjpeg', '-i', 'pipe:0',
    '-an', '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-c:v', encoder.name, ...encoder.options, '-pix_fmt', 'yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-g', String(fps * 2), '-video_track_timescale', String(fps * 1000), path,
  ]);
  try {
    for await (const frame of frames) {
      await new Promise((resolve, reject) => child.stdin.write(frame, error => error ? reject(error) : resolve()));
    }
    child.stdin.end();
    await Promise.all([finished(child.stdin), result]);
  } catch (error) {
    child.kill();
    const commandError = await result.catch(failure => failure);
    if (error.code === 'EPIPE' && commandError instanceof Error) throw commandError;
    throw error;
  }
}

export async function verifyMovie(command, path, { width, height, fps, count, duration }) {
  const { stdout, stderr } = await ffmpeg(command, [
    '-loglevel', 'info', '-xerror', '-nostdin', '-i', path,
    '-map', '0:v:0', '-map', '0:a:0', '-fps_mode', 'passthrough',
    '-progress', 'pipe:1', '-nostats', '-f', 'null', '-',
  ]);
  const video = stderr.match(/Stream #0:\d+[^\r\n]*Video: h264[^\r\n]*/)?.[0];
  const audio = stderr.match(/Stream #0:\d+[^\r\n]*Audio: aac[^\r\n]*/)?.[0];
  const seconds = stderr.match(/Duration: (\d+):(\d+):([\d.]+)/)?.slice(1).map(Number);
  const actualDuration = seconds ? seconds[0] * 3600 + seconds[1] * 60 + seconds[2] : NaN;
  const actualCount = Number([...stdout.matchAll(/^frame=(\d+)\r?$/gm)].at(-1)?.[1]);
  if (!video?.includes(`${width}x${height}`) || !video.includes('yuv420p')
      || !video.includes(`${fps} fps`) || !audio?.includes('stereo') || !audio.includes('48000 Hz')
      || actualCount !== count || Math.abs(actualDuration - duration) > 0.04 || !Number.isFinite(actualDuration)) {
    throw new Error(`Unexpected encoded media setting or sample count.\n${video}\n${audio}\n${actualCount} frames; ${actualDuration}s`);
  }
  return { video: video.trim(), audio: audio.trim(), frames: actualCount, duration: actualDuration };
}
