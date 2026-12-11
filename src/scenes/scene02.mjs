import { line, poly, text } from '../kit/draw.mjs';
import { phase, smooth } from '../beat/timeline.mjs';

function caption(c, label, x, y, size=24, color='#173b54', align='left') {
  text(c,label,x,y,{size,color,weight:700,align});
}

function cup(c,x,y,label,t,index) {
  const ink='#456568';
  const paper=index?'#c4d3ba':'#ece9c8';
  c.save();
  c.translate(x,y);
  c.fillStyle='#254b5330';
  c.beginPath();
  c.ellipse(0,126,97,12,0,0,Math.PI*2);
  c.fill();
  c.beginPath();
  c.ellipse(0,0,91,25,0,0,Math.PI*2);
  c.fillStyle='#597c75';
  c.fill();
  c.strokeStyle=ink;
  c.stroke();

  for(let i=0;i<9;i++){
    const p=((t*.63+i*.187+index*.23)%1+1)%1;
    const direction=i%2===0?1:-1;
    const xx=direction*(21+(40+i*3)*p);
    const yy=-8-(21+i%4*9)*Math.sin(Math.PI*p)+111*p*p;
    c.save();
    c.translate(xx,yy);
    c.rotate(direction*p*.83+i*.19);
    c.globalAlpha=Math.min(1,(1-p)*7);
    c.fillStyle=i%3===0?'#f9dfa2':'#9bbaa1';
    c.fillRect(-13,-7,26,14);
    c.strokeStyle='#456568';
    c.strokeRect(-13,-7,26,14);
    line(c,-8,-2,3,-2,'#4b716b');
    line(c,-8,2,8,2,'#4b716b');
    c.restore();
  }
  c.beginPath();
  c.moveTo(-91,0);
  c.bezierCurveTo(-67,28,67,28,91,0);
  c.lineTo(63,114);
  c.bezierCurveTo(49,131,-49,131,-63,114);
  c.closePath();
  c.fillStyle=paper;
  c.fill();
  c.strokeStyle=ink;
  c.lineWidth=2;
  c.stroke();
  c.beginPath();
  c.moveTo(-78,20);
  c.quadraticCurveTo(0,47,78,20);
  c.strokeStyle='#6e8a7e7d';
  c.stroke();
  caption(c,label,0,79,30,'#173b54','center');
  c.restore();
}

function stripPoint(a){
  const x=574+205*a;
  const y=727-361*Math.sin(Math.PI*.5*a);
  return [x,y];
}

function featureStrip(c,t){
  const head=phase(t,.15,2.05);
  if(head===0)return;
  for(let i=14;i>=0;i--){
    const a=head-i*.049;
    if(a<0)continue;
    const [x,y]=stripPoint(a);
    const [nx,ny]=stripPoint(a+.015);
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(ny-y,nx-x));
    c.fillStyle='#d3e5c9';
    c.fillRect(-14,-13,30,26);
    c.fillStyle='#547978';
    c.fillRect(-13,-7,28,14);
    for(const edge of [-11,8]){
      c.fillStyle='#296069';
      c.fillRect(-9,edge,4,3);
      c.fillRect(6,edge,4,3);
    }
    poly(c,[[-9,4],[-3,-4],[5,1],[10,-2],[13,4]],'#b2cdbc');
    c.restore();
  }
}

export default function render(c,s) {
  const t=s.t;
  c.save();
  c.fillStyle='#e5eddf';c.fillRect(108,260,1704,532);
  c.fillStyle='#b8d5d6';c.fillRect(111,540,1698,248);
  c.strokeStyle='#739e9b';
  for(let y=284;y<779;y+=24){c.beginPath();c.moveTo(118,y);c.lineTo(1796,y);c.stroke();}
  c.fillStyle='#13556e';c.fillRect(620,320,1140,397);
  c.fillStyle='#123b55';c.fillRect(630,329,1120,375);
  c.strokeStyle='#6eb6b1';
  for(let i=0;i<9;i++){
    c.beginPath();
    for(let x=636;x<=1740;x+=4){
      const y=402+33*i+Math.sin(x*.015+t*2+i*.7)*8+Math.cos(t*1.4-x*.028)*4;
      if(x===636)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.globalAlpha=.25;
    c.stroke();
  }
  c.globalAlpha=1;
  cup(c,229,539,'较少',t,0);
  cup(c,459,517,'稍多',t,1);
  caption(c,'能一次读进多少资料？',134,314,30);
  caption(c,'同一时期的其他 AI',344,718,24,'#173b54','center');
  const width=560+530*smooth(phase(t,2.05,3.25));
  c.fillStyle='#ffffff17';c.fillRect(642,345,width,337);
  c.strokeStyle='#a4e7d0';c.lineWidth=2;c.strokeRect(642,345,width,337);
  for(let x=653;x<642+width-14;x+=25){
    c.fillStyle='#8dc6ba7d';c.fillRect(x,352,14,8);c.fillRect(x,668,14,8);
  }
  featureStrip(c,t);
  caption(c,t<2.45?'一次读进大量资料':'能读的资料再翻倍',810,438,43,'#e5fbe4');
  const nx=1470, ny=551, progress=phase(t,.55,3.75), bx=784+(nx-784)*progress, by=488+63*progress;
  c.beginPath();c.moveTo(bx-78,by-80);c.lineTo(bx+120,by+40);c.lineTo(bx-52,by+75);c.closePath();
  const beam=c.createLinearGradient(bx-80,by,bx+93,by);
  beam.addColorStop(0,'#b7fff400');beam.addColorStop(1,'#b7fff47d');c.fillStyle=beam;c.fill();
  c.save();c.translate(nx,ny);c.rotate(-.43);c.fillStyle='#ff6859';c.fillRect(-31,-3,56,6);c.fillRect(16,-5,12,10);c.restore();
  const exit=smooth(phase(t,4.9,6));
  s.spark(bx-87+400*exit,by-20-95*exit,{scale:1.18,energy:1.4,turn:t*.6,color:'#c1ffe7'});
  if(t>=3.75){
    const lock=phase(t,3.75,4.05);
    c.strokeStyle='#ffe4b3';c.lineWidth=2;c.beginPath();c.arc(nx,ny,33+(1-lock)*23,0,Math.PI*2);c.stroke();
    caption(c,'找到了',1508,613,51,'#f7edb9');
    caption(c,'模拟查找线索',1509,646,24,'#d4f2e1');
  }
  c.restore();
}
