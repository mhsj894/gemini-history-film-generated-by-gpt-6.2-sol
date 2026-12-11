const fonts = {
  sans: '"Microsoft YaHei", "SimHei", "Segoe UI", sans-serif',
  mono: 'Consolas, "Microsoft YaHei", "SimHei", monospace',
  serif: 'Georgia, "Songti SC", SimSun, "Microsoft YaHei", serif',
};

export function seeded(seed) {
  let n = seed >>> 0;
  return () => {
    n = (n + 0x6D2B79F5) | 0;
    let z = Math.imul(n ^ (n >>> 15), 1 | n);
    z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

export function round(ctx, x, y, w, h, r = 12) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
}
export function fillRound(ctx, x, y, w, h, r, color) {
  round(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}
export function strokeRound(ctx, x, y, w, h, r, color, width = 1) {
  round(ctx, x, y, w, h, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
export function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
export function circle(ctx, x, y, r, fill = null, stroke = null, width = 1) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
export function poly(ctx, points, fill = null, stroke = null, width = 1, closed = true) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  if (closed) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function fontCSS(size, weight, font) { return `${weight} ${size}px ${fonts[font] ?? font}`; }
export function text(ctx, str, x, y, options = {}) {
  const { size = 26, color = '#fff', align = 'left', baseline = 'alphabetic', font = 'sans', weight = 500, maxWidth } = options;
  ctx.font = fontCSS(size, weight, font);
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillStyle = color;
  if (maxWidth === undefined) ctx.fillText(str, x, y);
  else ctx.fillText(str, x, y, maxWidth);
}

function wrap(ctx, str, limit) {
  const result = [];
  for (const paragraph of String(str).split('\n')) {
    let row = '';
    for (const token of paragraph.match(/[\x21-\x7e]+|[^\x21-\x7e]/gu) ?? []) {
      const units = ctx.measureText(token).width <= limit ? [token] : [...token];
      for (const unit of units) {
        if (row && ctx.measureText(row + unit).width > limit) {
          result.push(row.trimEnd());
          row = '';
        }
        if (row || unit.trim()) row += unit;
      }
    }
    result.push(row.trimEnd());
  }
  return result;
}

export function fitText(ctx, str, x, y, maxWidth, options = {}) {
  const { font = 'sans', weight = 500, size = 32, minSize = 24, maxLines = 2, lineHeight } = options;
  let chosen = Math.max(size, minSize);
  let lines;
  for (; chosen > minSize; chosen--) {
    ctx.font = fontCSS(chosen, weight, font);
    lines = wrap(ctx, str, maxWidth);
    if (lines.length <= maxLines) break;
  }
  ctx.font = fontCSS(chosen, weight, font);
  lines = wrap(ctx, str, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let tail = lines.at(-1);
    while (tail && ctx.measureText(tail + '…').width > maxWidth) tail = [...tail].slice(0, -1).join('');
    lines[lines.length - 1] = `${tail}…`;
  }
  const step = lineHeight ?? chosen * 1.2;
  lines.forEach((row, i) => text(ctx, row, x, y + i * step, { ...options, size: chosen }));
  return { size: chosen, lines, height: lines.length * step };
}

export function glow(ctx, x, y, r, color, alpha = 0.6) {
  if (!(r > 0) || !(alpha > 0)) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(alpha, 1);
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}

export function badge(ctx, label, x, y, width, colors = {}) {
  const { fill = '#171d2d', stroke = '#465577', ink = '#f6f3ec' } = colors;
  fillRound(ctx, x, y, width, 42, 7, fill);
  strokeRound(ctx, x, y, width, 42, 7, stroke);
  fitText(ctx, label, x + width / 2, y + 23, width - 18, { align: 'center', baseline: 'middle', size: 25, color: ink, maxLines: 1 });
}
