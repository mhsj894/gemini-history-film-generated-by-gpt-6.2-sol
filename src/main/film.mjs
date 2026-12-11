import { DURATION, HEIGHT, INTRO_CAPTIONS, OUTRO_CAPTIONS, SECTIONS, WIDTH, clamp, lerp, phase, sectionAt, smooth } from '../beat/timeline.mjs';
import { circle, fitText, line, poly, seeded, text } from '../kit/draw.mjs';
import { spark } from '../rig/spark.mjs';
import { themes } from './themes.mjs';
import { drawHandoff, maskIncoming, mixColor, transitionAt } from './transitions.mjs';
import intro from '../scenes/intro.mjs';
import scene01 from '../scenes/scene01.mjs';
import scene02 from '../scenes/scene02.mjs';
import scene03 from '../scenes/scene03.mjs';
import scene04 from '../scenes/scene04.mjs';
import scene05 from '../scenes/scene05.mjs';
import scene06 from '../scenes/scene06.mjs';
import scene07 from '../scenes/scene07.mjs';
import scene08 from '../scenes/scene08.mjs';
import scene09 from '../scenes/scene09.mjs';
import scene10 from '../scenes/scene10.mjs';
import scene11 from '../scenes/scene11.mjs';
import scene12 from '../scenes/scene12.mjs';
import scene13 from '../scenes/scene13.mjs';
import scene14 from '../scenes/scene14.mjs';
import scene15 from '../scenes/scene15.mjs';
import scene16 from '../scenes/scene16.mjs';
import outro from '../scenes/outro.mjs';

const renderers = [intro, scene01, scene02, scene03, scene04, scene05, scene06, scene07, scene08, scene09,
  scene10, scene11, scene12, scene13, scene14, scene15, scene16, outro];
const layers = new WeakMap();
const filmTrace = [24,40,66,65,72,79,96,89,94,90,33,60,81,91,94,97,100,93];

function makeTexture(doc) {
  const canvas = doc.createElement('canvas');
  canvas.width = canvas.height = 216;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const rng = seeded(82822);
  const image = g.createImageData(216,216);
  for (let i=0; i<image.data.length; i+=4) {
    const shade = rng() > .58 ? 255 : 0;
    image.data[i] = image.data[i+1] = image.data[i+2] = shade;
    image.data[i+3] = Math.floor(rng()*20);
  }
  g.putImageData(image,0,0);
  return canvas;
}

function paintBackground(ctx,theme,pattern) {
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0,0,WIDTH,HEIGHT);
  if (pattern) {
    ctx.save();
    ctx.globalAlpha = theme.light ? .62 : .33;
    ctx.fillStyle = pattern;
    ctx.fillRect(0,0,WIDTH,HEIGHT);
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha = theme.light ? .66 : .55;
  ctx.beginPath();
  for (let x=80; x<=1840; x+=40) { ctx.moveTo(x,80); ctx.lineTo(x,922); }
  for (let y=82; y<930; y+=40) { ctx.moveTo(80,y); ctx.lineTo(1840,y); }
  ctx.lineWidth = 1;
  ctx.strokeStyle = theme.grid;
  ctx.stroke();
  ctx.restore();
}

function sceneState(ctx, section, time, fps, getThumb, sparkOpacity = 1) {
  const theme = themes[section.index];
  return { section, time, t: time - section.start, fps, theme, thumbnail: getThumb,
    spark(x, y, options = {}) {
      ctx.save();
      ctx.globalAlpha *= sparkOpacity;
      spark(ctx,x,y,time,{ color: theme.accent, ...options });
      ctx.restore();
    },
  };
}

function layerCache(ctx) {
  const existing = layers.get(ctx);
  if (existing) return existing;
  const doc = ctx.canvas.ownerDocument;
  const thumbs = new Map();
  const pattern = doc ? ctx.createPattern(makeTexture(doc),'repeat') : null;
  let incoming;
  const incomingLayer = () => {
    if (incoming) return incoming;
    const canvas = doc?.createElement('canvas') ?? (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(WIDTH, HEIGHT) : null);
    if (!canvas) return null;
    canvas.width = WIDTH; canvas.height = HEIGHT;
    incoming = canvas.getContext('2d', { alpha: true, willReadFrequently: true });
    return incoming;
  };
  const thumbnail = (index) => {
    if (!doc) return null;
    if (thumbs.has(index)) return thumbs.get(index);
    const card = doc.createElement('canvas');
    card.width = 480; card.height = 158;
    const g = card.getContext('2d', { willReadFrequently: true });
    g.scale(.25,.25);
    g.translate(0,-219);
    const section = SECTIONS[index];
    const state = sceneState(g,section,section.start + (index === 10 ? 4.3 : 3.2),30);
    paintBackground(g,state.theme,null);
    renderers[index](g,state);
    thumbs.set(index,card);
    return card;
  };
  const cache = { pattern, thumbnail, incomingLayer };
  layers.set(ctx,cache);
  return cache;
}

function header(ctx,s) {
  const { section, theme } = s;
  const { index, date, title, kicker } = section;
  const tag = index < 6 ? '从聊天到看懂资料' : index < 11 ? '从回答到动手做' : '让不同的 AI 分工';
  line(ctx,96,90,1824,90,theme.accent,2);
  text(ctx,`档案 ${String(index).padStart(2,'0')} / 16`,105,125,{size:24,color:theme.mute,font:'mono',weight:600});
  fitText(ctx,kicker,102,190,1100,{size:62,minSize:45,color:theme.ink,weight:700,maxLines:1});
  text(ctx,date,1817,130,{size:26,color:theme.accent,font:'mono',align:'right',weight:700});
  fitText(ctx,title,1817,176,635,{size:28,color:theme.ink,align:'right',weight:600,maxLines:1});
  text(ctx,tag,1816,210,{size:24,color:theme.mute,align:'right'});
  line(ctx,96,222,1824,222,theme.grid,2);
}

function rail(ctx, time, theme, y, opacity = 1) {
  ctx.save();
  ctx.globalAlpha *= opacity;
  const x0 = 271, x1 = 1790;
  const ratio = clamp(time / DURATION);
  const x = x0 + (x1 - x0) * ratio;
  const points = filmTrace.map((v,i) => [x0 + (x1-x0)*i/(filmTrace.length-1), y-5-v*.17]);
  text(ctx,'发展时间线',105,y+13,{size:24,color:theme.ink,weight:600});
  line(ctx,x0,y+13,x1,y+13,theme.grid,2);
  poly(ctx,points,null,theme.grid,2,false);
  ctx.save();
  ctx.beginPath(); ctx.rect(x0-6,y-26,Math.max(0,x-x0+6),48); ctx.clip();
  poly(ctx,points,null,theme.accent,2,false);
  ctx.restore();
  points.forEach(([xx],i) => line(ctx,xx,y+9,xx,y+(i%4===0?19:16),theme.mute));
  const ix = Math.min(points.length-2,Math.floor(ratio*(points.length-1)));
  const mix = ratio*(points.length-1)-ix;
  const yy = points[ix][1] + (points[ix+1][1]-points[ix][1])*mix;
  circle(ctx,x,yy,5,theme.accent);
  ctx.restore();
}

function captions(ctx,s, opacity = 1, light = Number(s.theme.light)) {
  const { t, section } = s;
  const turn = 2.8;
  let caption = section.captions?.[t < turn ? 0 : 1];
  let alpha = t < turn ? 1 - smooth(phase(t,turn-.11,turn)) : smooth(phase(t,turn,turn+.12));
  if (section.index === 0) {
    const second = t >= 2.9;
    caption = INTRO_CAPTIONS[second ? 1 : 0];
    alpha = second ? smooth(phase(t,2.9,3.27)) : smooth(phase(t,.23,.72)) * (1-smooth(phase(t,2.55,2.9)));
  }
  if (section.index === 17) {
    const index = t < 4 ? 0 : t < 7 ? 1 : t < 10 ? 2 : 3;
    const start = [0,4,7,10][index], end = [4,7,10,15][index];
    caption = t < 15 ? OUTRO_CAPTIONS[index] : '';
    alpha = smooth(phase(t,start,start+.16)) * (1-smooth(phase(t,end-.15,end)));
  }
  const tint = mixColor('#060a18','#162131',light);
  const midAlpha = Math.round(lerp(245,238,light)).toString(16);
  const shade = ctx.createLinearGradient(0,930,0,1080);
  shade.addColorStop(0,`${tint}00`);
  shade.addColorStop(.35,`${tint}${midAlpha}`);
  shade.addColorStop(1,mixColor('#050810','#121a27',light));
  ctx.fillStyle = shade;
  ctx.fillRect(0,930,WIDTH,150);
  if (!caption) return;
  ctx.save();
  ctx.globalAlpha *= alpha * opacity;
  fitText(ctx,caption,960,973,1670,{align:'center',baseline:'middle',size:39,minSize:34,maxLines:1,color:'#fff7e8',font:section.index===0?'serif':'sans',weight:600});
  ctx.restore();
}

function plate(ctx, s, pattern, { titleOpacity = 1, drift = 0, push = 0, artOpacity = 1 } = {}) {
  const { section } = s;
  paintBackground(ctx,s.theme,pattern);
  ctx.save();
  ctx.beginPath();
  const chapter = section.index > 0 && section.index < 17;
  if (chapter) ctx.rect(80,223,1760,641);
  else ctx.rect(80,80,1760,850);
  ctx.clip();
  if (chapter) {
    const zoom = 1 + .024 * (1 - smooth(s.t / .45)) + .014 * smooth(phase(s.t,5.6,6)) + push;
    ctx.translate(960 + drift,535); ctx.scale(zoom,zoom); ctx.translate(-960,-535);
  }
  ctx.globalAlpha *= artOpacity;
  renderers[section.index](ctx,s);
  ctx.restore();
  if (chapter && titleOpacity > 0) {
    ctx.save();
    ctx.globalAlpha *= titleOpacity;
    header(ctx,s);
    ctx.restore();
  }
}

function composeTransition(ctx, layer, cache, transition, s) {
  const { beat, incoming, outgoing, u, progress, energy, direction, dip } = transition;
  const { time, fps } = s;
  const sparkOpacity = 1 - energy * .88;
  const before = sceneState(ctx, outgoing, Math.min(time, beat - .000001), fps, cache.thumbnail, sparkOpacity);
  const after = sceneState(layer, incoming, Math.max(beat, time), fps, cache.thumbnail, sparkOpacity);
  const drift = 24 * energy * direction;
  const push = .008 * energy;
  plate(ctx, before, cache.pattern, {
    titleOpacity: 1 - smooth(phase(u,.02,.26)), drift, push,
    artOpacity: dip ? 1 - smooth(phase(u,0,.52)) : 1,
  });
  layer.clearRect(0, 0, WIDTH, HEIGHT);
  plate(layer, after, cache.pattern, {
    titleOpacity: smooth(phase(u,.71,.98)), drift: -drift, push,
    artOpacity: dip ? smooth(phase(u,.46,1)) : 1,
  });
  maskIncoming(layer, transition);
  ctx.drawImage(layer.canvas, 0, 0);

  const from = before.theme, to = after.theme;
  const mixed = Object.fromEntries(['accent','grid','ink','mute'].map(key => [key,mixColor(from[key],to[key],progress)]));
  const railY = lerp(875, incoming.index === 17 ? 892 : 875, progress);
  rail(ctx, time, mixed, railY, outgoing.index === 0 ? progress : 1);
  drawHandoff(ctx, transition, time, mixed.accent, railY);
  const captionOpacity = u < .5 ? 1 - smooth(phase(u,.23,.48)) : smooth(phase(u,.52,.76));
  captions(ctx, s, captionOpacity, lerp(Number(from.light), Number(to.light), progress));
}

export function renderAt(ctx, time, state = {}) {
  const t = clamp(time,0,DURATION - .0000001);
  const section = sectionAt(t);
  const cache = layerCache(ctx);
  const s = sceneState(ctx,section,t,state.fps ?? 30,cache.thumbnail);
  const transition = transitionAt(t, section);
  const layer = transition ? cache.incomingLayer() : null;
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  if (transition && layer) composeTransition(ctx, layer, cache, transition, s);
  else {
    plate(ctx,s,cache.pattern);
    if (section.index !== 0) rail(ctx,t,s.theme,section.index === 17 ? 892 : 875);
    captions(ctx,s);
  }
  ctx.restore();
  return section;
}
