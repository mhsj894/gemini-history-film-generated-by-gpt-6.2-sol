import {circle, fillRound, line, strokeRound, text} from '../kit/draw.mjs';

const spin = Math.PI / 3;
const spectra = ['#ff8373', '#ffc06f', '#fff093', '#75f8bd', '#63ccff', '#b8a3ff'];
const limit = v => Math.max(0, Math.min(1, v));
const checks = [['列出路线',2.32],['算出总价',3.12],['检查遗漏',4.03]];

function buildLattice() {
  const vertices = [];
  const edges = [];
  const vertexByPosition = new Map();
  const directions = [[1,1,1], [1,-1,-1], [-1,1,-1], [-1,-1,1]];
  const vertex = position => {
    const key = position.join(',');
    if (!vertexByPosition.has(key)) {
      vertexByPosition.set(key, vertices.length);
      vertices.push(position.map(value => value / 2));
    }
    return vertexByPosition.get(key);
  };
  for (let x = -2; x <= 2; x++) {
    for (let y = -2; y <= 2; y++) {
      for (let z = -2; z <= 2; z++) {
        if ((x+y+z) % 2 || Math.abs(x) + Math.abs(y) + Math.abs(z) > 4) continue;
        const index = vertex([2*x,2*y,2*z]);
        for (const [dx,dy,dz] of directions) {
          const target = [2*x+dx,2*y+dy,2*z+dz];
          if (Math.hypot(...target) > 5.3) continue;
          edges.push([index,vertex(target)]);
        }
      }
    }
  }
  return {vertices,edges};
}

const {vertices,edges} = buildLattice();

export default function render(ctx, s) {
  const t = s.t;
  const glow = limit((t - 1.7) * 2);
  const hit = limit((t - 4.03) * 4);
  const shot = limit((t - 2.0) * 1.5);
  const aim = limit((t - 3.3) * 1.4);
  ctx.save();
  const path = (pts, color, width = 2) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  const a = .3 + t * .3;
  const points = vertices.map(([x,y,z]) => {
    const u = x*Math.cos(a) - z*Math.sin(a);
    const v = x*Math.sin(a) + z*Math.cos(a);
    const py = y*Math.cos(spin*.51) - v*Math.sin(spin*.51);
    const pz = y*Math.sin(spin*.51) + v*Math.cos(spin*.51);
    const scale = 126 * 9/(9+pz);
    return [965+u*scale, 520+py*scale, pz];
  });
  text(ctx,'C',126,414,{size:162,weight:700,color:'#e7faff'});
  text(ctx,'06  /  Carbon',136,465,{font:'mono',size:25,color:'#91e5ee'});
  text(ctx,'三城旅行',136,526,{size:32,color:'#b9dfec'});
  text(ctx,'怎么走最省钱？',136,570,{size:36,weight:700,color:'#e7faff'});
  const halo = ctx.createRadialGradient(965,520,42,965,520,380);
  halo.addColorStop(0, '#189dba3c');
  halo.addColorStop(1, '#05738b00');
  ctx.fillStyle = halo;
  ctx.fillRect(550,225,830,610);
  const edgeDepth = ([from,to]) => (points[from][2]+points[to][2])*.5;
  for (const [from,to] of edges.toSorted((a,b) => edgeDepth(b)-edgeDepth(a))) {
    const depth = limit((2.9-points[from][2])/5.8);
    path([points[from], points[to]], `rgba(113,225,249,${.18+depth*.63})`, 1.2+depth*2);
  }
  for (const [x,y,z] of points.toSorted((a,b) => b[2]-a[2])) {
    const depth = limit((2.9-z)/5.8);
    ctx.beginPath();
    ctx.arc(x,y,2.4+5*depth,0,Math.PI*2);
    ctx.fillStyle = `rgba(192,249,255,${.25+depth*.75})`;
    ctx.fill();
  }
  const sx = 459 + 36 * Math.sin(t * 1.7);
  s.spark(sx, 562, {scale: 1.08, energy: .64 + glow, turn: .17, color: '#c1faff'});
  if (shot > 0) {
    ctx.save();
    ctx.globalAlpha = .8 + .2 * Math.sin(t * 34);
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#8df8ff';
    path([[sx+35,562],[sx+35+(741-sx-35)*shot,562]], '#eaffff', 7);
    for (let i = 0; i < spectra.length; i++) {
      const delta = i - 2.5;
      path([[740,562],[740+215*shot,562+delta*66*shot],[740+490*shot,562]], spectra[i], 2.3 + glow);
    }
    path([[1230,562],[1230+390*aim,562]], '#ffffff', 8+hit*6);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(1620,562);
  if (hit <= 0) {
    ctx.rotate(.785 + .06*Math.sin(t*2));
    ctx.fillStyle = '#162b3f';
    ctx.strokeStyle = '#abd5e4';
    ctx.lineWidth = 3;
    ctx.fillRect(-48,-48,96,96);
    ctx.strokeRect(-48,-48,96,96);
  } else {
    for (let i = 0; i < 20; i++) {
      const angle = 2.39996*i;
      const r = (t-4.03)*(65 + (i % 7)*32);
      ctx.save();
      ctx.translate(Math.cos(angle)*r, Math.sin(angle)*r);
      ctx.rotate(angle+t*.9);
      ctx.globalAlpha = 1-limit((t-4.5)*.43);
      path([[0,-8], [14,5], [-7,9], [0,-8]], spectra[i % 6], 2.2);
      ctx.restore();
    }
  }
  ctx.restore();
  fillRound(ctx,1430,274,300,193,16,'#14253a');
  strokeRound(ctx,1430,274,300,193,16,'#52768a',2);
  text(ctx,'分开算，再核对',1460,321,{size:30,weight:700,color:'#dcf8ff'});
  checks.forEach(([label,when],i)=>{
    const y=357+i*39;
    const ready=t>=when;
    circle(ctx,1470,y-7,10,ready?'#9ceee1':'#1c3548',ready?'#9ceee1':'#628596',2);
    if(ready){
      line(ctx,1465,y-7,1469,y-3,'#183b49',2);
      line(ctx,1469,y-3,1476,y-11,'#183b49',2);
    }
    text(ctx,label,1496,y+1,{size:25,color:ready?'#d4f5f5':'#a6c2ce'});
  });
  fillRound(ctx,1443,718,275,57,12,hit?'#23514f':'#1c2d41');
  strokeRound(ctx,1443,718,275,57,12,hit?'#8bddcb':'#557286',2);
  text(ctx,hit?'给出省钱路线':'核对计算结果',1580,756,{align:'center',size:30,weight:650,color:'#dcf8ff'});
  ctx.restore();
}
