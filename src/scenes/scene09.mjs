import {circle, fillRound, fitText, line, strokeRound} from '../kit/draw.mjs';
import {phase, smooth} from '../beat/timeline.mjs';

const phosphor = '#67fca0';
export default function render(ctx, s) {
  const {t} = s;
  const left = 144, top = 252, width = 1632, height = 562;
  fillRound(ctx,left,top,width,height,18,'#000302');
  strokeRound(ctx,left,top,width,height,18,'#286944',2);
  for(let y=top+56; y<top+height-6; y+=6) line(ctx,left+7,y,left+width-7,y,'#0d2315',1);
  [0,1,2].forEach(i=>circle(ctx,left+28+i*23,top+26,5,i===0?phosphor:'#254b35'));
  fitText(ctx,'AI 动手做任务',left+107,top+36,400,{size:29,color:phosphor,weight:700,maxLines:1});
  fitText(ctx,'情景演示',left+width-30,top+35,250,{size:24,color:'#a4cbb1',align:'right',maxLines:1});
  line(ctx,left,top+53,left+width,top+53,'#255c3e',2);
  const lanes = [
    {name:'Claude', task:'修复程序错误', steps:['找到错误','修改代码','修好了'], color:'#d89877'},
    {name:'GPT', task:'解数学题', steps:['拆开题目','逐步验算','解出答案'], color:'#a5d5ff'},
    {name:'Gemini', task:'四个 AI 分工做事', steps:[], color:phosphor}
  ];
  lanes.forEach(({name,task,steps,color}, i) => {
    const x=left+28+i*540;
    if (i) line(ctx,x-23,top+70,x-23,top+height-29,'#1f5535',2);
    fitText(ctx,task,x,top+116,490,{size:36,color,weight:750,maxLines:1});
    fitText(ctx,name,x,top+157,490,{size:26,color:'#a4cbb1',weight:650,maxLines:1});
    steps.forEach((step,j) => {
      const p=phase(t,.15+j*.48+i*.15,.68+j*.55+i*.2);
      if(p<=0) return;
      const shown=step.slice(0,Math.ceil(step.length*p));
      const y=top+251+j*71;
      fitText(ctx,shown,x,y,450,{size:29,color:j===2?phosphor:'#b4ccb7',maxLines:1});
      if(p<1) fillRound(ctx,x+ctx.measureText(shown).width+5,y-24,11,27,0,phosphor);
    });
  });
  const split = smooth(phase(t,1.65,2.82));
  const labels=['写代码','运行测试','检查记录','修复问题'];
  const ex=left+1108;
  if(split<1) s.spark(ex+230,top+345,{scale:1.1-split*.45,energy:1+split,turn:t,color:phosphor});
  labels.forEach((label,i) => {
    const x=ex+110+(i%2)*240;
    const y=top+260+Math.floor(i/2)*142;
    if(split>0) {
      ctx.save();
      ctx.globalAlpha=split;
      const pass=phase(t,3.32+i*.39,3.93+i*.39);
      s.spark(ex+230+(x-ex-230)*split,top+345+(y-top-345)*split,{scale:.46,energy:1+pass,turn:t+i,color:phosphor});
      fitText(ctx,label,x,y+51,205,{size:29,color:'#b0e8c3',align:'center',weight:700,maxLines:1});
      fitText(ctx,pass===1?'已完成':'进行中',x,y+84,205,{size:24,color:pass===1?phosphor:'#94bd9e',align:'center',maxLines:1});
      ctx.restore();
    }
  });
}
