import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { openFilm, frame } from './browser.mjs';
import { ffmpeg, findEncoder, verifyMovie, writeFrames } from './ffmpeg.mjs';
import { ROOT, serve } from './serve.mjs';

const options = {
  fps: { type: 'string', default: '30' },
  workers: { type: 'string' },
  time: { type: 'string', default: '8' },
  start: { type: 'string', default: '0' },
  duration: { type: 'string' },
  'thumb-width': { type: 'string', default: '360' },
  out: { type: 'string' },
  report: { type: 'string' },
  entry: { type: 'string', default: 'index.html' },
  help: { type: 'boolean', short: 'h' },
};

const { positionals: [command], values } = parseArgs({ options, allowPositionals: true });
if (!command || values.help) {
  console.log([
    'npm run server',
    'npm run shot -- --time 18.5 [--out out/shot.png]',
    'npm run sheet -- [--thumb-width 360] [--out out/contact-sheet.png]',
    'npm run check -- [--report out/frame-check.json]',
    'npm run render -- [--fps 30|60] [--workers 4] [--out out/gemini-history.mp4]',
    'npm run encode -- [--fps 30|60] [--out out/gemini-history.mp4]',
    'Use --start and --duration on render or encode to work with a short excerpt.',
  ].join('\n'));
} else {
  try {
    await main();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}

async function main() {
  const { DURATION, WIDTH, HEIGHT, SECTIONS, contactTimes } = await import('../src/beat/timeline.mjs');
  const fps = Number(values.fps);
  if (![30, 60].includes(fps)) throw new Error('--fps must be 30 or 60');
  const rows = chapterRows(SECTIONS, DURATION, contactTimes?.());
  if (['shot', 'sheet', 'check'].includes(command)) {
    await withPreview(async url => {
      const browser = await openFilm(url);
      try {
        if (command === 'shot') {
          const time = Number(values.time);
          if (!Number.isFinite(time) || time < 0 || time >= DURATION) throw new Error('--time is outside the film');
          const destination = outputPath(values.out, 'shot.png');
          await save(destination, await frame(browser, time, fps));
          return;
        }
        if (command === 'sheet') {
          const width = Number(values['thumb-width']);
          if (!Number.isInteger(width) || width < 160 || width > 640) {
            throw new Error('--thumb-width must be an integer from 160 to 640');
          }
          await contactSheet(browser, rows, fps, width, outputPath(values.out, 'contact-sheet.png'));
          return;
        }
        await checkSequence(browser, rows, outputPath(values.report ?? values.out, 'frame-check.json'));
      } finally {
        await browser.close();
      }
    });
    return;
  }
  if (!['render', 'encode'].includes(command)) throw new Error(`Unknown command "${command}"`);
  const start = Number(values.start);
  const duration = Number(values.duration ?? DURATION - start);
  if (!Number.isFinite(start) || !Number.isFinite(duration) || start < 0 || duration <= 0 || start + duration > DURATION
      || Math.abs(start * fps - Math.round(start * fps)) > 1e-9
      || Math.abs(duration * fps - Math.round(duration * fps)) > 1e-9) {
    throw new Error('--start and --duration must specify a frame-aligned excerpt within the film');
  }
  const full = start === 0 && duration === DURATION;
  const name = full && fps === 30 ? 'gemini-history' : full ? 'gemini-history-60fps' : 'gemini-history-excerpt';
  const output = outputPath(values.out, `${name}.mp4`);
  if (!output.toLowerCase().endsWith('.mp4')) throw new Error('--out must name an .mp4 file');
  const reportPath = outputPath(values.report, `${name}-render.json`);
  const workers = Number(values.workers ?? Math.min(4, Math.max(1, availableParallelism() - 2)));
  if (!Number.isInteger(workers) || workers < 1 || workers > 12) throw new Error('--workers must be an integer from 1 to 12');
  const encoder = await findEncoder(WIDTH, HEIGHT, fps);
  const properties = { width: WIDTH, height: HEIGHT, fps, count: Math.round(duration * fps), duration, start };
  const key = await sourceFingerprint(encoder, properties);
  const renderDir = join(ROOT, '.tmp', 'renders', key);
  await mkdir(renderDir, { recursive: true });
  const blocks = await buildBlocks(renderDir, properties);
  const pending = blocks.filter(block => !block.complete);
  console.log(`${encoder.name} + AAC · ${WIDTH}×${HEIGHT} · ${fps} fps · ${properties.count} frames · ${blocks.length - pending.length}/${blocks.length} blocks ready`);
  const started = performance.now();
  if (pending.length > 0) {
    if (command === 'encode') throw new Error(`${pending.length} blocks are missing. Run npm run render with the same options to produce them.`);
    await withPreview(url => renderBlocks(url, encoder, properties, pending, workers, blocks.length));
  }
  const verification = await muxAndVerify(encoder, properties, blocks, renderDir, output);
  await save(reportPath, JSON.stringify({
    ...properties, ...verification, encoder: encoder.name, sourceFingerprint: key,
    blocks: blocks.length, reusedBlocks: blocks.length - pending.length,
    elapsedSeconds: Number(((performance.now() - started) / 1000).toFixed(2)), output,
  }, null, 2) + '\n');
}

function outputPath(path, fallback) {
  return path ? resolve(path) : join(ROOT, 'out', fallback);
}

async function save(path, contents) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
  console.log(path);
}

async function withPreview(operation) {
  const server = await serve();
  try {
    const url = new URL(values.entry, server.url);
    if (url.origin !== new URL(server.url).origin) throw new Error('--entry must name a local preview file');
    url.searchParams.set('capture', '1');
    return await operation(url.href);
  } finally {
    await server.close();
  }
}

function chapterRows(sections, duration, chapterTimes) {
  let rows = sections.map(section => ({
    ...section,
    start: section.start,
    duration: section.duration ?? section.end - section.start,
  }));
  if (rows[0]?.start > 0) {
    rows.unshift({ id: 'opening', start: 0, duration: rows[0].start, title: '序幕' });
  }
  const last = rows.at(-1);
  const end = last?.start + last?.duration;
  if (end < duration) {
    rows.push({ id: 'ending', start: end, duration: duration - end, title: '尾声' });
  }
  rows = rows.map(row => ({
    ...row,
    times: row.id === 'outro'
      ? [102.6, 111.5, 117.6]
      : chapterTimes?.[row.index - 1]
        ?? [0.22, 0.50, 0.78].map(progress => row.start + row.duration * progress),
  }));
  return rows;
}

async function contactSheet(browser, rows, fps, width, output) {
  const image = await browser.evaluate(async (chapters, rate, imageWidth) => {
    await document.fonts.ready;
    const film = window.__film;
    const sheet = document.createElement('canvas');
    const imageHeight = Math.round(imageWidth * 9 / 16);
    const rowHeight = imageHeight + 29;
    const margin = 20;
    sheet.width = imageWidth * 3 + margin * 4;
    sheet.height = rowHeight * chapters.length + margin;
    const context = sheet.getContext('2d');
    context.fillStyle = '#111212';
    context.fillRect(0, 0, sheet.width, sheet.height);
    context.font = '16px "Microsoft YaHei", sans-serif';
    context.textBaseline = 'top';
    for (const [rowIndex, chapter] of chapters.entries()) {
      const y = margin + rowHeight * rowIndex;
      context.fillStyle = '#e8e5df';
      context.fillText([chapter.date, chapter.title || chapter.id].filter(Boolean).join('  '), margin, y);
      for (const [index, time] of chapter.times.entries()) {
        const x = margin + index * (imageWidth + margin);
        await film.renderAt(time, rate);
        context.drawImage(film.canvas, x, y + 22, imageWidth, imageHeight);
        context.fillStyle = '#1b1d20';
        context.fillRect(x + imageWidth - 66, y + 28, 60, 20);
        context.fillStyle = '#f2f2f2';
        context.fillText(time.toFixed(2) + 's', x + imageWidth - 64, y + 29);
      }
    }
    return sheet.toDataURL('image/png').split(',')[1];
  }, rows, fps, width);
  await save(output, Buffer.from(image, 'base64'));
}

async function checkSequence(browser, rows, output) {
  const digest = image => createHash('sha256').update(image).digest('hex');
  const frames = [...new Set(rows.flatMap(row => [row.times[0], row.times[1]]).map(time => Math.round(time * 30)))];
  const records = [];
  for (const number of frames) {
    const time = number / 30;
    records.push({ time, frame30: number, sha30: digest(await frame(browser, time, 30)) });
  }
  // Deliberately seek backwards before comparing the identical timestamp at 60 fps.
  for (const record of [...records].reverse()) {
    record.sha30AfterSeek = digest(await frame(browser, record.time, 30));
    record.sha60 = digest(await frame(browser, record.time, 60));
    record.orderIndependent = record.sha30 === record.sha30AfterSeek;
    record.aligned = record.sha30 === record.sha60;
  }
  const passed = records.every(record => record.orderIndependent && record.aligned);
  await save(output, JSON.stringify({ passed, samples: records.length, records }, null, 2) + '\n');
  if (!passed) {
    const differences = records.filter(record => !record.orderIndependent || !record.aligned);
    throw new Error(`Frame comparison diverged at ${differences.map(record => record.time.toFixed(3)).join(', ')}s`);
  }
  console.log(`${records.length} nonsequential and aligned 30/60 fps samples match`);
}

async function sourceFingerprint(encoder, properties) {
  const hash = createHash('sha256');
  hash.update(JSON.stringify({ encoder, properties, entry: values.entry }));
  async function addPath(path) {
    const absolute = join(ROOT, path);
    const info = await stat(absolute).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (!info) return;
    if (info.isDirectory()) {
      for (const name of (await readdir(absolute)).sort()) await addPath(join(path, name));
      return;
    }
    hash.update(path);
    hash.update(await readFile(absolute));
  }
  const paths = ['src', 'assets', 'audio', 'index.html', 'style.css', 'tools/film.mjs', 'tools/browser.mjs', 'tools/ffmpeg.mjs'];
  for (const path of new Set([...paths, values.entry])) await addPath(path);
  return hash.digest('hex').slice(0, 20);
}

async function buildBlocks(directory, { count, fps }) {
  const framesPerBlock = 6 * fps;
  const blocks = [];
  for (let from = 0; from < count; from += framesPerBlock) {
    const number = blocks.length + 1;
    const name = `block-${String(number).padStart(3, '0')}`;
    const mp4 = join(directory, name + '.mp4');
    const done = join(directory, name + '.json');
    const until = Math.min(from + framesPerBlock, count);
    const block = { name, number, mp4, done, from, until };
    try {
      const meta = JSON.parse(await readFile(done, 'utf8'));
      block.complete = meta.count === until - from && meta.size > 0 && (await stat(mp4)).size === meta.size;
    } catch (error) {
      if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
      block.complete = false;
    }
    blocks.push(block);
  }
  return blocks;
}

async function renderBlocks(url, encoder, properties, pending, workers, total) {
  const { start, fps } = properties;
  let next = 0;
  let finished = total - pending.length;
  let fatal;
  const run = async () => {
    let browser;
    try {
      while (!fatal && next < pending.length) {
        const block = pending[next++];
        const temporary = join(dirname(block.mp4), block.name + '-partial.mp4');
        const started = performance.now();
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            browser ??= await openFilm(url);
            async function* frames() {
              for (let number = block.from; number < block.until; number++) {
                yield await frame(browser, start + number / fps, fps, 'image/jpeg');
              }
            }
            await writeFrames(encoder, temporary, fps, frames());
            await rename(temporary, block.mp4);
            const { size } = await stat(block.mp4);
            await writeFile(block.done, JSON.stringify({ count: block.until - block.from, size }));
            const seconds = ((performance.now() - started) / 1000).toFixed(1);
            console.log(`[${++finished}/${total}] ${block.name} · frames ${block.from}–${block.until - 1} · ${seconds}s`);
            break;
          } catch (error) {
            await browser?.close().catch(() => {});
            browser = undefined;
            if (attempt === 3) throw new Error(`${block.name} failed after 3 attempts`, { cause: error });
            console.warn(`${block.name} retry ${attempt}/2 · ${error.message.split(/\r?\n/)[0]}`);
          }
        }
      }
    } catch (error) {
      fatal ??= error;
    } finally {
      await browser?.close().catch(() => {});
    }
  };
  await Promise.all(Array.from({ length: Math.min(workers, pending.length) }, run));
  if (fatal) throw fatal;
}

async function muxAndVerify(encoder, properties, blocks, cache, output) {
  const { synthesizeTrack, SAMPLE_RATE } = await import('../audio/synth.mjs');
  const { writeWav } = await import('../audio/wav.mjs');
  const { start, duration } = properties;
  const pcm = await synthesizeTrack();
  if (!(pcm instanceof Float32Array) || SAMPLE_RATE !== 48000) {
    throw new Error('Expected 48 kHz interleaved stereo Float32Array from audio/synth.mjs');
  }
  const firstSample = Math.round(start * SAMPLE_RATE) * 2;
  const sampleCount = Math.round(duration * SAMPLE_RATE) * 2;
  if (pcm.length < firstSample + sampleCount) throw new Error('Synthesized audio is shorter than the render');
  const wav = join(cache, 'audio.wav');
  await writeWav(wav, pcm.subarray(firstSample, firstSample + sampleCount), SAMPLE_RATE);
  const list = join(cache, 'concat.txt');
  await writeFile(list, blocks.map(block => `file '${block.name}.mp4'`).join('\n') + '\n');
  await mkdir(dirname(output), { recursive: true });
  const temporary = output.replace(/\.mp4$/i, '-partial.mp4');
  await ffmpeg(encoder.command, [
    '-loglevel', 'error', '-nostdin', '-y', '-f', 'concat', '-safe', '1', '-i', list, '-i', wav,
    '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
    '-movflags', '+faststart', temporary,
  ]);
  const verification = await verifyMovie(encoder.command, temporary, properties);
  await rename(temporary, output);
  console.log(output);
  return verification;
}
