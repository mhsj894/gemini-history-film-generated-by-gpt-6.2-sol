import {circle, fillRound, fitText, line, poly, strokeRound, text} from '../kit/draw.mjs';
import {lerp, phase, smooth} from '../beat/timeline.mjs';

const mono={font:'mono'};
const gold='#ffd77d';
const elements=[
  ['H',0,0],['He',17,0],
  ['Li',0,1],['Be',1,1],['B',12,1],['C',13,1],['N',14,1],['O',15,1],['F',16,1],['Ne',17,1],
  ['Na',0,2],['Mg',1,2],['Al',12,2],['Si',13,2],['P',14,2],['S',15,2],['Cl',16,2],['Ar',17,2],
];
const specialties=['H 快速操作','C 解决难题','Ne 写代码','Ar 写长文'];
export default function render(ctx,s) {
  const {t}=s;
  const impact=2.5;
  const release=phase(t,impact,5.82);
  const flip=phase(t,.87,1.83);
  const rally=smooth(phase(t,1.87,impact));
  const tile=smooth(phase(t,3.94,5.43));
  ctx.save();
  ctx.globalAlpha *= 1 - .79 * smooth(phase(t,impact,4.4));
  for(const [x,y,w,h,label] of [[157,266,447,515,'GPT-6.1 Sol'],[1310,266,447,515,'Claude Opus 5.5']]) {
    poly(ctx,[[x,y+76],[x+w-71,y],[x+w,y+51],[x+w,y+h],[x,y+h]],'#10121c','#373a4d',2);
    for(let j=0;j<10;j++) line(ctx,x+21,y+101+j*37,x+w-22,y+101+j*37,'#35384869');
    fitText(ctx,label,x+w/2,y+440,w-48,{...mono,size:29,align:'center',color:'#b2bacd',weight:700,maxLines:1});
    if(t > impact) {
      poly(ctx,[[x+50,y+152],[x+204,y+192],[x+164,y+268],[x+302,y+250],[x+283,y+389],[x+379,y+459]],null,'#e3a45b',2,false);
    }
  }
  ctx.restore();
  if(t<impact){
    ctx.save();
    ctx.translate(release?0:Math.sin(t*77)*Math.sin(Math.PI*flip)*9,0);
    fillRound(ctx,459,321,1002,367,24,'#151625');
    strokeRound(ctx,459,321,1002,367,24,'#727482',4);
    const sequence=flip<.52?'3.9':'4.0?';
    [...sequence].forEach((digit,i)=>{
      const x=526+i*225;
      fillRound(ctx,x,374,197,244,19,'#242836');
      strokeRound(ctx,x,374,197,244,19,'#454c5d',2);
      text(ctx,digit,x+98,566+Math.sin(Math.PI*flip)*31,{...mono,size:190,color:'#dce2eb',align:'center',weight:700});
      line(ctx,x,495,x+197,495,'#131625',7);
      circle(ctx,x+8,495,8,'#5e667a');
      circle(ctx,x+189,495,8,'#5e667a');
    });
    fitText(ctx,flip>.86?'版本号卡住了':'Gemini 版本号',963,661,580,{size:31,color:flip>.86?gold:'#bec9db',align:'center',weight:650,maxLines:1});
    ctx.restore();
  }
  if(t>impact){
    for(let i=0;i<60;i++){
      const angle=i*2.39996;
      const travel=Math.sin(Math.PI*release*.78)*(145+(i%13)*47);
      const [, col, row] = elements[i % elements.length];
      const gather = smooth(phase(t,3.38+(i%6)*.04,5.13+(i%7)*.035));
      const dx=lerp(960+Math.cos(angle)*travel,301+77*col,gather);
      const dy=lerp(505+Math.sin(angle)*travel*.63,431+98*row,gather);
      ctx.save();
      ctx.translate(dx,dy);
      ctx.rotate(angle+release*8);
      ctx.globalAlpha=1-gather*.98;
      const r=lerp(8+i%17,2,gather);
      poly(ctx,[[-r,-r*.4],[r,-r],[r*.8,r],[-r*.36,r*.7]],i%3?'#9da4ad':gold);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha=tile;
    elements.forEach(([symbol,col,row],i)=>{
      const x=267+col*77,y=388+row*98;
      const focus=['H','C','Ne','Ar'].includes(symbol);
      fillRound(ctx,x,y,67,85,7,'#141d2b');
      strokeRound(ctx,x,y,67,85,7,focus?gold:'#52637b',2);
      text(ctx,String(i+1),x+9,y+23,{...mono,size:18,color:'#a5b7d2'});
      text(ctx,symbol,x+34,y+65,{...mono,size:36,color:focus?gold:'#c5d0e1',align:'center'});
    });
    fitText(ctx,'四个版本，各有专长',800,509,660,{size:42,color:gold,align:'center',weight:750,maxLines:1});
    specialties.forEach((specialty,i)=>{
      const x=450+i*179;
      fillRound(ctx,x,536,164,60,8,'#1e2634');
      strokeRound(ctx,x,536,164,60,8,'#745e35',2);
      fitText(ctx,specialty,x+82,575,146,{size:27,color:'#f7e9ce',align:'center',weight:700,maxLines:1});
    });
    ctx.restore();
  }
  const sx=t<impact?170+790*rally:960+690*tile;
  const sy=t<impact?745-240*rally:505-174*tile;
  if(rally>0&&release<.37) {
    for(let j=1;j<=12;j++){
      const weight=(13-j)/13;
      line(ctx,sx-j*21,sy+j*6,sx,sy,`rgba(255,190,97,${weight*.15})`, weight*18);
    }
  }
  s.spark(sx,sy,{scale:1.13+.31*Math.sin(Math.PI*rally),energy:1+rally+release*.3,turn:t*.74,color:gold});
}
