import { HEIGHT, SECTIONS, WIDTH, lerp, phase, smooth } from '../beat/timeline.mjs';
import { line, poly } from '../kit/draw.mjs';
import { spark } from '../rig/spark.mjs';

const HALF_WINDOW = .43;
const WIDE_HALF_WINDOW = .53;
const OUTRO_HALF_WINDOW = .6;
const wideEntries = new Set([1, 6, 8, 9]);

export function transitionAt(time, active) {
  const next = SECTIONS[active.index + 1];
  const incoming = active.index && time - active.start < OUTRO_HALF_WINDOW ? active : next;
  if (!incoming || !incoming.index) return null;

  const outro = incoming.index === 17;
  const reversed = incoming.index === 9 || outro;
  const wide = wideEntries.has(incoming.index) || outro;
  const dip = incoming.index === 11;
  const beat = incoming.start;
  const half = outro ? OUTRO_HALF_WINDOW : wide ? WIDE_HALF_WINDOW : HALF_WINDOW;
  if (Math.abs(time - beat) >= half) return null;

  const u = phase(time, beat - half, beat + half);
  const progress = smooth(u);
  const direction = reversed ? -1 : 1;
  const feather = wide ? 225 : 145;
  const slope = -.105 * direction;
  const overscan = feather + HEIGHT * Math.abs(slope) / 2 + 1;
  const x = WIDTH / 2 + direction * (progress - .5) * (WIDTH + overscan * 2);
  return {
    outgoing: SECTIONS[incoming.index - 1], incoming, beat, u, progress, direction, feather, slope, x, dip,
    energy: Math.sin(Math.PI * u) ** 2,
  };
}

export function maskIncoming(ctx, transition) {
  const { x, feather, slope, direction, dip, progress } = transition;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  if (dip) {
    ctx.fillStyle = `rgba(0,0,0,${progress})`;
  } else {
    const dx = direction * feather / (1 + slope * slope);
    const y = HEIGHT / 2;
    const gradient = ctx.createLinearGradient(x - dx, y + dx * slope, x + dx, y - dx * slope);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(.25, '#000000df');
    gradient.addColorStop(.75, '#00000020');
    gradient.addColorStop(1, '#0000');
    ctx.fillStyle = gradient;
  }
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();
}

export function mixColor(from, to, weight) {
  const a = Number.parseInt(from.slice(1), 16);
  const b = Number.parseInt(to.slice(1), 16);
  const channels = [16, 8, 0].map(shift => Math.round(lerp((a >> shift) & 255, (b >> shift) & 255, weight)));
  return `#${channels.map(value => value.toString(16).padStart(2, '0')).join('')}`;
}

export function drawHandoff(ctx, transition, time, accent, railY) {
  const { x, slope, direction, energy, incoming, dip } = transition;
  const at = y => x + slope * (y - HEIGHT / 2);
  const y = railY - 15 - energy * (dip ? 226 : 31);
  const cursor = at(y);
  const visibility = smooth(phase(cursor, 78, 164)) * (1 - smooth(phase(cursor, 1756, 1842)));
  if (!visibility) return;
  const cat = incoming.index === 17;
  const color = cat || dip ? '#ffce86' : accent;

  ctx.save();
  ctx.beginPath();
  ctx.rect(80, 80, 1760, 850);
  ctx.clip();
  ctx.globalAlpha = visibility * energy;
  if (!dip) line(ctx, at(227), 227, at(853), 853, `${color}38`, 1.5);
  const length = lerp(60, 225, energy);
  const tail = Array.from({ length: 19 }, (_, i) => {
    const f = i / 18;
    return [cursor - direction * f * length, y + 24 * f * f * energy];
  });
  poly(ctx, tail, null, `${color}37`, 12, false);
  poly(ctx, tail, null, `${color}b2`, 2, false);
  spark(ctx, cursor, y, time, { scale: cat ? .61 : .46, color, cat, energy: .95 + energy * .41 });
  ctx.restore();
}
