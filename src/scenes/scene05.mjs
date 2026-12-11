import { line, text, fillRound, strokeRound, circle } from '../kit/draw.mjs';
import { phase } from '../beat/timeline.mjs';
export default function render(c,s) {
  const t=s.t, fold=phase(t,2.1,4.1), exit=phase(t,4.8,6);
  const label=(x,y,str,size=26,color='#eeeaca')=>text(c,str,x,y,{size,color,weight:700});
  c.save();fillRound(c,112,255,1696,534,11,'#342e34');
  for(let i=0;i<48;i++){
    const x0=155+(i%8)*121, y0=329+Math.floor(i/8)*71, a=phase(fold,i/75,1);
    const x=x0+(1280-x0)*a, y=y0+(506-y0)*a;
    if(a>.99)continue;
    c.globalAlpha=1-a*.8;
    fillRound(c,x,y,84,53,3,'#9e835a');
    for(let j=0;j<3;j++)line(c,x+10,y+13+j*9,x+53+(i+j)%3*7,y+13+j*9,'#ecd4a1');
    c.fillStyle='#f1ca79';c.fillRect(x+67,y+11,6,6);
  }
  c.globalAlpha=1;
  for(let j=0;j<3;j++){
    const x=235+j*265+190*Math.sin(t*1.6+j),y=390+j*99+46*Math.sin(t*2.2+j);
    circle(c,x,y,33,'#654e35c9','#ffda87',5);
    line(c,x+25,y+24,x+55,y+53,'#ffda87',11);
    line(c,x-12,y,x+12,y,'#ffe6a4',2);line(c,x,y-12,x,y+12,'#ffe6a4',2);
  }
  const x=640+720*fold+220*exit,y=489-105*fold-72*exit;

  fillRound(c,1209,327,516,377,9,'#e9dcb2');
  strokeRound(c,1218,337,498,357,5,'#ac9b77');
  label(1245,384,'研究报告',34,'#433b42');
  label(1245,420,'附上资料出处',26,'#654e47');
  for(let i=0;i<6;i++){
    const progress=phase(t,2.1+i*.32,2.6+i*.32);
    if(progress<=0)continue;
    line(c,1248,459+i*33,1248+(344-(i%3)*48)*progress,459+i*33,'#696053',5);
    if(progress>.93)label(1642,465+i*33,`[${i+1}]`,22,'#3e695e');
  }
  label(155,758,`演示 · 已查 ${Math.min(48,Math.floor(t*24))} / 48 页`,25);
  s.spark(x,y,{scale:1.32,energy:1.45,turn:t*.54,color:'#ffe393'});
  c.restore();
}
