import { CUES, OUTRO, clamp, lerp, phase, smooth } from '../beat/timeline.mjs';
import { circle, fillRound, glow, line, poly, seeded, strokeRound, text } from '../kit/draw.mjs';

const rows = [
  '1H . . . . . . . . . . . . . . . . 2He',
  '3Li 4Be . . . . . . . . . . 5B 6C 7N 8O 9F 10Ne',
  '11Na 12Mg . . . . . . . . . . 13Al 14Si 15P 16S 17Cl 18Ar',
  '19K 20Ca 21Sc 22Ti 23V 24Cr 25Mn 26Fe 27Co 28Ni 29Cu 30Zn 31Ga 32Ge 33As 34Se 35Br 36Kr',
  '37Rb 38Sr 39Y 40Zr 41Nb 42Mo 43Tc 44Ru 45Rh 46Pd 47Ag 48Cd 49In 50Sn 51Sb 52Te 53I 54Xe',
  '55Cs 56Ba . 72Hf 73Ta 74W 75Re 76Os 77Ir 78Pt 79Au 80Hg 81Tl 82Pb 83Bi 84Po 85At 86Rn',
  '87Fr 88Ra . 104Rf 105Db 106Sg 107Bh 108Hs 109Mt 110Ds 111Rg 112Cn 113Nh 114Fl 115Mc 116Lv 117Ts 118Og',
  '. . 57La 58Ce 59Pr 60Nd 61Pm 62Sm 63Eu 64Gd 65Tb 66Dy 67Ho 68Er 69Tm 70Yb 71Lu .',
  '. . 89Ac 90Th 91Pa 92U 93Np 94Pu 95Am 96Cm 97Bk 98Cf 99Es 100Fm 101Md 102No 103Lr .',
];
const elements = [
  {symbol:'H',color:'#ff73a9',shells:1,job:'批量做小任务'},
  {symbol:'C',color:'#d2edff',shells:2,job:'拆难题、验答案'},
  {symbol:'Ne',color:'#ff8456',shells:2,job:'把网页做漂亮'},
  {symbol:'Ar',color:'#ac9bff',shells:3,job:'把长稿写完整'},
].map((element,i)=>({...element,when:CUES.elements[i]-OUTRO}));
const active = Object.fromEntries(elements.map(element=>[element.symbol,element]));
const cells = rows.flatMap((row, j) => row.split(' ').flatMap((token, i) => {
  if (token === '.') return [];
  const [, number, symbol] = /^(\d+)(\D+)$/.exec(token);
  return [{ number, symbol, i, j, x: 96 + i * 96, y: 250 + j * 63 + (j > 6 ? 18 : 0) }];
}));
const rng = seeded(11918);
const stars = Array.from({length: 128}, () => [85 + rng() * 1750, 84 + rng() * 790, .5 + rng() * 1.6, rng() * 6.28]);
const trend = [40,60,64,59,68,91,86,92,88,34,57,77,89,93,96,100];

function atom(ctx, x, y, color, shells, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  circle(ctx, 0, 0, 3.5, color);
  for (let i=0; i<shells; i++) {
    const r = 9 + i * 6;
    const a = t * (i % 2 ? -1 : 1) + i * 1.8;
    circle(ctx, 0, 0, r, null, color, 1.1);
    circle(ctx, Math.cos(a)*r, Math.sin(a)*r, 2.5, color);
  }
  ctx.restore();
}

function matrix(ctx,s,opacity) {
  const t = s.t;
  ctx.save(); ctx.globalAlpha *= opacity;
  text(ctx, '十六个演进节点', 106,155,{size:64,weight:700,color:'#e7edf7'});
  text(ctx, '2023.12 — 2026.12', 1792,149,{font:'mono',size:32,align:'right',color:'#b8c3d8'});
  const flight = smooth(phase(t, 3.55, 4.75));
  for (let i = 0; i < 16; i++) {
    const x = 109 + (i % 4) * 435, y = 204 + Math.floor(i / 4) * 150;
    const shrink = 1 - flight * .72;
    const ww = 410 * shrink, hh = 135 * shrink;
    const bx = lerp(x, 140 + (i * 379) % 1640, flight);
    const by = lerp(y, 256 + (i * 89) % 500, flight);
    const thumb = s.thumbnail(i + 1);
    if (thumb) ctx.drawImage(thumb, bx, by, ww, hh);
    strokeRound(ctx,bx,by,ww,hh,4, i === 9 ? '#bfb2f0' : '#5e7389', i === 9 ? 3 : 1);
    if (flight < .35) {
      fillRound(ctx,bx+7,by+7,40,27,3,'#12182b');
      text(ctx,String(i+1).padStart(2,'0'),bx+27,by+27,{size:17,font:'mono',align:'center',color:'#fff'});
    }
  }
  for (let n = 0; n < 4; n++) {
    const points = trend.slice(n * 4, n * 4 + 4).map((value, i) => [133 + i * 435, 333 + n * 150 - value * .66]);
    poly(ctx, points, null, '#ffd39c', 3, false);
    points.forEach(([x,y]) => circle(ctx,x,y,4,'#fff0bf'));
  }
  ctx.restore();
}

function table(ctx, s, opacity) {
  const t = s.t;
  const pull = smooth(phase(t, 4, 11));
  ctx.save(); ctx.globalAlpha *= opacity;
  ctx.translate(960, 540); ctx.scale(lerp(.973, 1, pull), lerp(.973, 1, pull)); ctx.translate(-960, -540);
  text(ctx, 'Gemini 4 元素周期表', 960, 148, { size: 75, weight: 700, color: '#eef2fa', align: 'center' });
  text(ctx, '四款模型各有拿手活', 960, 194, { size: 29, color: '#cbd6eb', align: 'center' });
  line(ctx,96,216,1824,216,'#4a5a77');
  for (const tile of cells) {
    const { x,y,number,symbol,i,j } = tile;
    const info = active[symbol];
    const when = info?.when ?? Infinity;
    const on = smooth(phase(t, when, when + .45));
    const breathe = .67 + .18 * Math.sin(t * 1.55 + i * 1.8 + j * 2.22);
    ctx.save();
    if (on) {
      const {color,shells} = info;
      glow(ctx,x+45,y+29,95,color, (t < when + 1 ? .55 : .24) * on);
      ctx.globalAlpha *= .46 + on * .54;
      fillRound(ctx,x,y,90,57,4,'#182139');
      strokeRound(ctx,x,y,90,57,4,color,2.2);
      text(ctx,number,x+7,y+17,{size:15,font:'mono',color});
      text(ctx,symbol,x+9,y+48,{size:32,font:'mono',color:'#faf8ef',weight:700});
      atom(ctx,x+65,y+35,color,shells,t,.68);
      if (t < when+1.25) {
        ctx.globalAlpha *= 1-smooth(phase(t,when+.3,when+1.25));
        poly(ctx, [[x+45,y+29],[x-30,224],[x+124,224]], `${color}26`);
      }
    } else {
      ctx.globalAlpha *= breathe;
      ctx.setLineDash([4,4]);
      strokeRound(ctx,x,y,90,57,4,'#6f829f');
      ctx.setLineDash([]);
      text(ctx,number,x+9,y+17,{size:15,font:'mono',color:'#a8b6cb'});
      text(ctx,symbol,x+9,y+47,{size:27,font:'mono',color:'#8d9db7',weight:700});
    }
    ctx.restore();
  }
  elements.forEach(({symbol,color,job,when},i)=>{
    const appear=smooth(phase(t,when,when+.45));
    if(appear===0) return;
    const x=390+(i%2)*422;
    const y=254+Math.floor(i/2)*65;
    ctx.save();
    ctx.globalAlpha*=appear;
    fillRound(ctx,x,y,372,54,8,'#172139');
    strokeRound(ctx,x,y,372,54,8,color+'91',1.5);
    text(ctx,symbol,x+33,y+38,{font:'mono',size:34,align:'center',color,weight:750});
    text(ctx,job,x+76,y+38,{size:29,color:'#f4f3ee',weight:650});
    ctx.restore();
  });
  if (t > 10) {
    ctx.globalAlpha *= smooth(phase(t,10,11));
    s.spark(1527, 843, { scale: .5, color: '#ffc378', energy: .8, cat: true });
    text(ctx,'极其猫',1561,854,{size:27,weight:700,color:'#ffd69a'});
  }
  ctx.restore();
}

export default function outro(ctx,s) {
  const t = s.t;
  for (const [x,y,r,a] of stars) {
    ctx.save(); ctx.globalAlpha *= .34 + .18 * Math.sin(t * .9 + a);
    circle(ctx,x,y,r,'#bed6ed'); ctx.restore();
  }
  const cross = smooth(phase(t, 3.2, 4.65));
  if (cross < 1) matrix(ctx,s,1-cross);
  if (cross > 0) table(ctx,s,cross);
  const tail = phase(t, 15, 17.15);
  if (tail > 0) {
    const p = q => [141 + 1650 * q, 279 + 260 * Math.sin(Math.PI * q) - 18 * q];
    const points = Array.from({length:36}, (_,i) => p(tail * i / 35));
    const fade = 1 - smooth(phase(t, 17.1, 17.95));
    ctx.save(); ctx.globalAlpha *= fade;
    poly(ctx,points,null,'#f2ab5369',10,false);
    poly(ctx,points,null,'#ffdb95',2.5,false);
    const [x,y] = p(tail);
    s.spark(x,y,{scale:lerp(.61,.24,tail),cat:true,energy:clamp(fade*1.4),color:'#ffbc70',turn:tail*1.7});
    ctx.restore();
  }
}
