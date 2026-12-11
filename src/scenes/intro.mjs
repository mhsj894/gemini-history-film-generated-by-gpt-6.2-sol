import { smooth, phase, lerp } from '../beat/timeline.mjs';
import { circle, line, poly, seeded, text } from '../kit/draw.mjs';

const rng = seeded(191423);
const dust = Array.from({ length: 98 }, () => [rng() * 760, rng() * 470, .5 + rng() * 1.7]);

export default function intro(ctx, s) {
  const t = s.t;
  const open = .9 + .1 * smooth(t / .95);
  const reveal = smooth(phase(t, 2.8, 3.4));
  ctx.save();
  ctx.globalAlpha = open;
  ctx.fillStyle = '#1c2c3b';
  ctx.fillRect(80, 82, 1760, 770);
  for (let x = 82; x < 1840; x += 39) line(ctx, x, 82, x, 850, x % 3 ? '#334957' : '#355263');
  for (let y = 82; y < 850; y += 39) line(ctx, 82, y, 1838, y, '#334957');
  for (const [x, y, radius] of dust) circle(ctx, 1000 + x, 135 + y, radius, '#748b8b');
  ctx.fillStyle = '#f4eace';
  ctx.fillRect(105, 107, 1710, 78);
  text(ctx, '一个 AI 助手的成长史', 132, 159, { size: 29, color: '#253544', font: 'serif', weight: 700 });
  text(ctx, '第十八卷', 1785, 158, { size: 26, color: '#4c5658', align: 'right', font: 'serif' });
  line(ctx, 126, 249, 832, 249, '#788a8e');
  text(ctx, 'GEMINI', 124, 380, { size: 142, color: '#f0e8d4', font: 'serif', weight: 700 });
  text(ctx, '进化史', 126, 519, { size: 123, color: '#f0e8d4', font: 'serif', weight: 700 });
  text(ctx, '从 1.0 到元素周期表', 135, 590, { size: 42, color: '#efc68b', font: 'serif', weight: 700 });
  line(ctx, 126, 631, 840, 631, '#788a8e');
  text(ctx, '2023 — 2026', 136, 688, { size: 27, color: '#b5c6c6', font: 'mono' });

  ctx.save();
  ctx.translate(1373, 514);
  ctx.rotate(-.059 + reveal * .038);
  const paper = ctx.createLinearGradient(-390, -303, 408, 248);
  paper.addColorStop(0, '#eee3bc'); paper.addColorStop(.55, '#f5e9cb'); paper.addColorStop(1, '#cfc39c');
  ctx.fillStyle = '#0a1a2880'; ctx.fillRect(-407, -269, 828, 539);
  poly(ctx, [[-420,-280],[409,-280],[409,262],[-420,262]], paper, '#695f47', 2);
  ctx.save(); ctx.translate(-395,-250);
  for (const [x, y, radius] of dust) circle(ctx, x, y, radius, '#86724929');
  ctx.restore();
  for (let x = -390; x < 405; x += 40) line(ctx, x, -255, x, 227, '#c1b48b');
  for (let y = -255; y < 233; y += 35) line(ctx, -390, y, 386, y, '#c1b48b');
  line(ctx, -352, 156, 353, 156, '#3f5348', 3);
  line(ctx, -352, 156, -352, -197, '#3f5348', 3);
  const points = [[-288,105],[-123,30],[43,-45],[207,-120],[342,-182]];
  ctx.setLineDash([12,8]);
  poly(ctx, points, null, '#6b5a45', 2, false);
  ctx.setLineDash([]);
  points.forEach(([x,y], i) => {
    if (i === 4 && reveal > .1) return;
    circle(ctx, x, y, 7, '#dec394', '#27464d', 2);
    text(ctx, i === 4 ? '5.0?' : `${i + 1}.0`, x, y + 39, {
      color: '#30454b', size: 28, align: 'center', font: 'serif', weight: 700,
    });
  });
  if (reveal > 0) {
    ctx.globalAlpha *= reveal;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
      const cell = (j === 0 && (i === 0 || i === 6)) || j > 1;
      if (cell) ctx.strokeRect(177 + i * 24, -194 + j * 24, 21, 21);
    }
    line(ctx, 120, -23, 346, -65, '#bf6145', 4);
    ctx.globalAlpha = open;
  }
  text(ctx, '图一  从前，AI 常用 1.0、2.0、3.0 表示新旧', -355, 214, {
    color: '#34464b', size: 28, font: 'serif', weight: 700,
  });
  ctx.restore();
  const run = smooth(phase(t, 4.2, 5));
  if (reveal) s.spark(lerp(1625, 1780, run), lerp(370, 864, run), { scale: lerp(1.12, .48, run), energy: reveal * 1.3, color: '#f2a957' });
  text(ctx, '——《大模型炼金术编年史》，第 18 卷（虚构书名）', 960, 898, {
    size: 25, color: '#475761', font: 'serif', align: 'center',
  });
  ctx.restore();
}
