import { circle, line, fitText, fillRound, poly } from '../kit/draw.mjs';
import { phase } from '../beat/timeline.mjs';

function muteScreen(ctx, t, y, index) {
  fillRound(ctx,105,y,535,246,12,'#263038');
  fitText(ctx,index?'只有画面，没声音':'早期 AI 视频',130,y+37,480,{size:29,color:'#e4eaec',weight:700,maxLines:1});
  fillRound(ctx,127,y+51,490,149,6,'#576169');
  ctx.save();
  ctx.beginPath();ctx.rect(127,y+51,490,149);ctx.clip();
  for(let i=0;i<10;i++) line(ctx,130,y+53+i*16,616,y+53+i*16,'#89939a50');
  const x=281+83*index, head=y+101;
  circle(ctx,x,head,32,'#252e39');
  fillRound(ctx,x-53,head+37,105,71,24,'#252e39');
  const talk=7+6*Math.abs(Math.sin(t*7+index*3));
  fillRound(ctx,x+11,head+6,25,talk,6,'#8c9395');
  ctx.restore();
  const k=569;
  poly(ctx,[[k-25,y+111],[k-15,y+111],[k,y+99],[k,y+141],[k-15,y+130],[k-25,y+130]],'#ff9c91');
  line(ctx,k+7,y+104,k+28,y+136,'#ff9c91',3);
  line(ctx,130,y+221,603,y+221,'#9dadaf',2);
}

export default function render(ctx,s) {
  const {t}=s;
  ctx.save();
  muteScreen(ctx,t,253,0);
  muteScreen(ctx,t,520,1);
  const x=659, width=1152;
  fillRound(ctx,x,253,width,513,13,'#152e39');
  fitText(ctx,'画面和声音一起生成',x+28,295,820,{size:35,color:'#e0f7ef',weight:700,maxLines:1});
  fitText(ctx,'Veo 3',x+width-26,293,200,{size:26,color:'#a9d4d5',align:'right',weight:650,maxLines:1});

  ctx.save();ctx.beginPath();ctx.rect(x+21,311,width-42,347);ctx.clip();
  const sky=ctx.createLinearGradient(0,311,0,536);
  sky.addColorStop(0,'#365d8b');sky.addColorStop(.68,'#bd999c');sky.addColorStop(1,'#ffcb8f');
  ctx.fillStyle=sky;ctx.fillRect(x+21,311,width-42,347);
  circle(ctx,x+877,503,74,'#ffe0a9');
  const sea=ctx.createLinearGradient(0,503,0,660);
  sea.addColorStop(0,'#449693');sea.addColorStop(1,'#0a354f');
  ctx.fillStyle=sea;ctx.fillRect(x+21,506,width-42,153);
  const surf = .6+.4*Math.cos(t*Math.PI*2);
  for(let i=0;i<13;i++) {
    const y=509+i*14;
    ctx.beginPath();ctx.moveTo(x+20,659);
    for(let j=20;j<=width-17;j+=9) {
      const yy=y+Math.sin(j*(.014-i*.0005)+i-t*2.9)*(1+i*.57)*(.7+surf*.4);
      ctx.lineTo(x+j,yy);
    }
    ctx.lineTo(x+width-20,659);ctx.closePath();
    ctx.fillStyle=i%2 ? '#c3e5df17' : '#19426332';ctx.fill();
    ctx.strokeStyle='#b8eee34a';ctx.lineWidth=1+i*.13;ctx.stroke();
  }
  for(let i=0;i<5;i++) {
    const xx=x+((105+i*212+t*(45+i*7))%1090), y=424-i*19+Math.sin(t*3+i)*10, w=29-i*3;
    const wing=Math.sin(t*5+i)*8;
    ctx.beginPath();ctx.moveTo(xx-w,y-6+wing);ctx.quadraticCurveTo(xx-w*.42,y-13,xx,y);
    ctx.quadraticCurveTo(xx+w*.4,y-14,xx+w,y-5+wing);
    ctx.strokeStyle='#232b3e';ctx.lineWidth=4-i*.48;ctx.stroke();
  }
  ctx.restore();
  fitText(ctx,'海浪和风声',x+32,729,171,{size:29,color:'#b9fff0',weight:650,maxLines:1});
  ctx.beginPath();ctx.strokeStyle='#89ffde';ctx.lineWidth=2;
  for(let j=209;j<width-23;j+=3) {
    const current = t*9 - j*.02;
    const y=719+Math.sin(j*.23+current)*(7+14*surf*Math.sin(j*.029-t*3)**2)+Math.sin(j*.031-t*5)*9;
    if(j===209)ctx.moveTo(x+j,y);else ctx.lineTo(x+j,y);
  }
  ctx.stroke();

  const exit=phase(t,4.75,6);
  s.spark(891+648*phase(t,0,4.5)+203*exit,553-75*phase(t,0,4.3)-51*exit,{scale:1.18,energy:1.35,turn:t*.48,color:'#b9fff0'});
  if(t>=2.2&&t<3.5) {
    ctx.globalAlpha=Math.min(1,(t-2.2)*5,(3.5-t)*5);
    fillRound(ctx,1274,555,495,92,10,'#172c3f');
    fitText(ctx,'Deep Think 竞赛版',1298,585,445,{size:24,color:'#d6deec',weight:650,maxLines:1});
    fitText(ctx,'达到国际奥数金牌水平',1298,625,445,{size:32,color:'#ffe1a1',weight:750,maxLines:1});
  }
  ctx.restore();
}
