import { DURATION, SECTIONS, beatAt, clamp } from '../beat/timeline.mjs';
import { renderAt } from './film.mjs';

const canvas = document.querySelector('#film');
const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
function draw(time, fps = 30) { return renderAt(ctx,time,{fps}); }
await document.fonts.ready;
window.__film = Object.freeze({ ready: true, renderAt: draw, canvas, duration: DURATION });
draw(0,30);

if (!document.documentElement.classList.contains('capture')) initializeTransport();

function initializeTransport() {
  const seek = document.querySelector('#seek');
  const toggle = document.querySelector('#toggle');
  const timeReadout = document.querySelector('#time');
  const chapter = document.querySelector('#chapter');
  const rate = document.querySelector('#rate');
  const beat = document.querySelector('#beat');
  const message = document.querySelector('#message');
  let current = 0;
  let fps = 30;
  let clock;
  let scorePromise;
  let audioBuffer;
  let playing = false;
  let pending = false;
  let anchor = 0;
  let source;
  let animation;
  let displayedFrame = -1;
  const queryFps = new URLSearchParams(location.search).get('fps');
  if (queryFps === '60') fps = Number(rate.value = queryFps);

  SECTIONS.forEach((section,i) => {
    const prefix = i && i < SECTIONS.length - 1 ? `${String(i).padStart(2, '0')} · ` : '';
    chapter.add(new Option(prefix + (section.kicker ?? section.title),String(i)));
  });

  function readTime(seconds) {
    const mins = Math.floor(seconds/60);
    const secs = (seconds % 60).toFixed(2).padStart(5,'0');
    return `${String(mins).padStart(2,'0')}:${secs}`;
  }
  function refresh(position) {
    current = clamp(position,0,DURATION);
    const frame = Math.min(DURATION * fps - 1,Math.floor(current * fps + 1e-6));
    if (frame !== displayedFrame) {
      draw(frame / fps,fps);
      displayedFrame = frame;
    }
    seek.value = String(current);
    timeReadout.value = `${readTime(frame / fps)} / 01:59`;
    const info = beatAt(frame / fps);
    chapter.value = String(info.section.index);
    beat.value = info.pickup ? `引子 · 拍 ${info.beat}` : `小节 ${info.bar} · 拍 ${info.beat}`;
  }

  function tell(text = '') {
    message.textContent = text;
    message.hidden = !text;
  }

  function loadScore() {
    if (!scorePromise) {
      scorePromise = new Promise((resolve,reject) => {
        const worker = new Worker(new URL('./score-worker.mjs',import.meta.url),{type:'module'});
        worker.addEventListener('message', ({data}) => {
          worker.terminate();
          if (data.error) { reject(new Error(data.error)); return; }
          const {pcm,sampleRate} = data;
          const buffer = clock.createBuffer(2,pcm.length/2,sampleRate);
          const asLeft = buffer.getChannelData(0), asRight = buffer.getChannelData(1);
          for (let i=0; i<asLeft.length; i++) {
            asLeft[i] = pcm[2*i];
            asRight[i] = pcm[2*i+1];
          }
          resolve(buffer);
        },{once:true});
        worker.addEventListener('error', (e) => {
          worker.terminate(); reject(new Error(e.message || '合成器未能启动'));
        },{once:true});
        worker.postMessage('synthesize');
      }).catch(error => { scorePromise = undefined; throw error; });
    }
    return scorePromise;
  }
  function stopSound() {
    if (source) { source.stop(); source.disconnect(); source = undefined; }
  }
  function startSound() {
    stopSound();
    source = clock.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(clock.destination);
    anchor = clock.currentTime - current;
    source.start(0,current);
  }
  function transportLabel(on) {
    toggle.textContent = on ? 'Ⅱ 暂停' : '▶ 播放';
    toggle.setAttribute('aria-label',on ? '暂停' : '播放');
  }
  function pause() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(animation);
    stopSound();
    transportLabel(false);
  }
  function tick() {
    if (!playing) return;
    refresh(clock.currentTime - anchor);
    if (current >= DURATION) pause();
    else animation = requestAnimationFrame(tick);
  }
  async function togglePlayback() {
    if (playing) { refresh(clock.currentTime - anchor); pause(); return; }
    if (pending) return;
    pending = true;
    try {
      clock ??= new AudioContext({sampleRate:48000});
      await clock.resume();
      if (!audioBuffer) { tell('正在离线合成配乐'); audioBuffer = await loadScore(); }
      if (current >= DURATION - .001) refresh(0);
      startSound();
      playing = true;
      transportLabel(true);
      tell();
      animation = requestAnimationFrame(tick);
    } catch (err) { tell(`音频初始化失败。${err.message}`); }
    finally { pending = false; }
  }
  function jump(position) {
    refresh(position);
    if (playing && current < DURATION) startSound();
    else if (playing) pause();
  }
  function step(direction) {
    if (playing) { refresh(clock.currentTime - anchor); pause(); }
    const f = displayedFrame + direction;
    refresh(clamp(f,0,DURATION * fps - 1) / fps);
  }

  toggle.addEventListener('click',togglePlayback);
  document.querySelector('#back').addEventListener('click',() => step(-1));
  document.querySelector('#forward').addEventListener('click',() => step(1));
  seek.addEventListener('input',() => jump(Number(seek.value)));
  chapter.addEventListener('change',() => jump(SECTIONS[Number(chapter.value)].start));
  rate.addEventListener('change',() => { fps = Number(rate.value); displayedFrame = -1; refresh(current); });
  document.addEventListener('keydown', event => {
    if (event.target.closest('button, input, select')) return;
    if (event.code === 'Space') { event.preventDefault(); togglePlayback(); }
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  refresh(0);
}
