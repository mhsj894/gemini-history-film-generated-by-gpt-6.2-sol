import { circle, glow, line, poly } from '../kit/draw.mjs';
import { clamp } from '../beat/timeline.mjs';

const tau = 2 * Math.PI;

export function starPath(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * .08, -r * .08, r, 0);
  ctx.quadraticCurveTo(r * .08, r * .08, 0, r);
  ctx.quadraticCurveTo(-r * .08, r * .08, -r, 0);
  ctx.quadraticCurveTo(-r * .08, -r * .08, 0, -r);
  ctx.closePath();
}

export function spark(ctx, x, y, time, { scale = 1, energy = 1, turn = 0, color = '#69a8ff', cat = false } = {}) {
  const power = clamp(energy, .02, 2);
  const pulse = .93 + .07 * Math.cos(time * tau * 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  glow(ctx, 0, 0, cat ? 122 : 100, color, .35 * power);
  ctx.save();
  ctx.rotate(turn + Math.sin(time * .64) * .23);
  for (let i = 0; i < 2; i++) {
    const tilt = (i ? .76 : -.76);
    const angle = time * (i ? -3.1 : 3.8) + i * 2.6;
    ctx.save();
    ctx.rotate(tilt);
    ctx.globalAlpha *= clamp(power * (.48 + .17 * i), .1, .86);
    ctx.beginPath();
    ctx.ellipse(0, 0, 65, 23, 0, 0, tau);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    circle(ctx, 65 * Math.cos(angle), 23 * Math.sin(angle), 3.8, i ? '#fff8e8' : color);
    ctx.restore();
  }
  ctx.rotate(Math.sin(time * 1.1) * .11);
  ctx.globalAlpha *= clamp(power * .9, .13, 1);
  const r = (32 + 9 * clamp(power)) * pulse;
  const paint = ctx.createLinearGradient(-r, -r, r, r);
  paint.addColorStop(0, '#ffffff');
  paint.addColorStop(.38, cat ? '#fff2bd' : '#efffff');
  paint.addColorStop(1, color);
  starPath(ctx, r);
  ctx.fillStyle = paint;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
  if (cat) {
    ctx.globalAlpha *= clamp(power, .15, 1);
    poly(ctx, [[-41, -24], [-49, -64], [-15, -44]], '#522c22', color, 3);
    poly(ctx, [[15, -44], [49, -64], [41, -24]], '#522c22', color, 3);
    poly(ctx, [[-40, -31], [-42, -51], [-26, -42]], '#ffe0a7');
    poly(ctx, [[26, -42], [42, -51], [40, -31]], '#ffe0a7');
    for (let i = -1; i <= 1; i++) {
      line(ctx, 35, 10 + i * 7, 58, 11 + i * 12, color, 2.6);
      line(ctx, -35, 10 + i * 7, -58, 11 + i * 12, color, 2.6);
    }
  }
  ctx.restore();
}
