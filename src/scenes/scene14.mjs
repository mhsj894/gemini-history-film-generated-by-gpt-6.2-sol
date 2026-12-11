import {circle, fillRound, line, strokeRound, text} from '../kit/draw.mjs';
import {phase} from '../beat/timeline.mjs';

const mono={font:'mono'};
const magenta='#ff8bda';
const cyan='#65f8f4';
const nodes=[[185,417],[366,417],[366,557],[568,557],[568,383],[766,383],[766,645],[1004,645],[1004,489],[1220,489]];
const branches=[[366,417,366,297],[568,557,568,737],[766,383,958,383],[1004,645,1004,754],[1004,489,1004,417]];
const steps=['取照片','读日期','找相册','查重复','分组','归档','核对','汇总','报结果','完成'];
function at(p) {
  const f=p*(nodes.length-1);
  const idx=Math.min(nodes.length-2,Math.floor(f));
  const k=f-idx;
  return [nodes[idx][0]+(nodes[idx+1][0]-nodes[idx][0])*k,nodes[idx][1]+(nodes[idx+1][1]-nodes[idx][1])*k];
}
export default function render(ctx,s) {
  const {t}=s;
  const p=phase(t,.1,5.45);
  const photos=Math.floor(100*Math.pow(p,.78));
  for (const [a,b,c,d] of branches){
    line(ctx,a,b,c,d,'#3c345c',3);
    circle(ctx,c,d,12,'#291a43','#694a79',2);
  }
  const particleAlpha=phase(t,1.43,2.1)*(1-.54*phase(t,3.34,5.68));
  if(particleAlpha>0){
    ctx.save();
    ctx.globalAlpha*=particleAlpha;
    for(let i=0;i<17;i++){
      const [a,b,c,d]=branches[i%branches.length];
      const u=(t*(.31+i%3*.067)+i*.272)%1;
      const x=a+(c-a)*u+12*Math.sin(t*6+i*2);
      const y=b+(d-b)*u+9*Math.cos(t*7+i*2.5);
      circle(ctx,x,y,2+i%3,i%2?magenta:cyan);
      if(i%3===1) text(ctx,'H',x+8,y+2,{...mono,size:11,color:i%2?magenta:cyan});
    }
    ctx.restore();
  }
  for(let i=1;i<nodes.length;i++){
    const [x,y]=nodes[i];
    const [a,b]=nodes[i-1];
    line(ctx,a,b,x,y,'#192d42',22);
    line(ctx,a,b,x,y,'#465170',2);
    const f=phase(p,(i-1)/(nodes.length-1),i/(nodes.length-1));
    if(f>0) line(ctx,a,b,a+(x-a)*f,b+(y-b)*f,i%2?cyan:magenta,5);
  }
  nodes.forEach(([x,y],i)=>{
    const reached=i/(nodes.length-1)<=p;
    fillRound(ctx,x-49,y-29,98,58,12,reached?'#163641':'#121c2c');
    strokeRound(ctx,x-49,y-29,98,58,12,reached?cyan:'#596284',2);
    text(ctx,steps[i],x,y+1,{size:25,baseline:'middle',align:'center',color:reached?'#e1fffe':'#d1e4f9',weight:650});
  });
  text(ctx,'H',186,366,{size:112,color:magenta,weight:750});
  text(ctx,'01  /  Hydrogen',142,487,{...mono,size:24,color:'#e8c2ef'});
  for(let i=1;i<=4;i++){
    const a=Math.max(0,p-i*.047);
    const [x,y]=at(a);
    ctx.save();
    ctx.globalAlpha=.9-i*.15;
    s.spark(x,y,{scale:.18+i*.026,energy:1.35,turn:t+i,color:i%2?magenta:cyan});
    ctx.restore();
  }
  const [px,py]=at(p);
  s.spark(px,py,{scale:.64,energy:1.42,turn:t*1.9,color:magenta});
  fillRound(ctx,1316,282,434,487,23,'#131a2f');
  strokeRound(ctx,1316,282,434,487,23,'#5b5179',2);
  text(ctx,'批量整理照片',1351,344,{size:36,weight:700,color:'#f1d9f4'});
  text(ctx,'已整理',1351,391,{size:25,color:'#c7d7ec'});
  text(ctx,String(photos),1346,485,{...mono,size:104,color:cyan,weight:750});
  text(ctx,'/ 100 张',1572,477,{...mono,size:31,color:'#b4d1e1'});
  line(ctx,1348,515,1717,515,'#3d466a',2);
  text(ctx,'按月归档',1351,562,{size:28,color:'#dfbcef'});
  ['1 月','2 月','3 月'].forEach((month,i)=>{
    const x=1351+i*127;
    const filed=p>=(i+1)*.3;
    fillRound(ctx,x,592,44,24,6,filed?'#215760':'#38304c');
    fillRound(ctx,x,603,107,59,8,filed?'#215760':'#38304c');
    text(ctx,month,x+53,640,{size:25,align:'center',color:filed?'#d9ffff':'#c3b2d4'});
  });
  text(ctx,'流程模拟',1351,725,{size:25,color:'#abb0ce'});
}
