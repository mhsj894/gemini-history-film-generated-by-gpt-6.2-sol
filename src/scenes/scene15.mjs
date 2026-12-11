import {circle, fillRound, glow, line, strokeRound, text} from '../kit/draw.mjs';
import {phase, smooth} from '../beat/timeline.mjs';

const mono={font:'mono'};
const neon='#ff936a';
const cream='#ffd19d';
const paths=[
  {color:neon, pts:[[760,647],[946,647],[855,532],[760,647],[815,544],[967,544],[946,647],[997,620],[967,544],[996,489]]},
  {color:cream, pts:[[780,565],[848,565],[885,540],[911,507],[872,437],[821,436],[754,408],[785,472],[812,505],[868,525],[911,507]]},
  {color:cream, pts:[[879,448],[936,403],[942,351],[973,328],[1004,347],[1005,376],[967,393],[928,473],[911,507]]},
  {color:neon, pts:[[1004,350],[1125,391],[1010,385],[967,393],[1004,350]]},
  {color:cream, pts:[[796,476],[853,472],[908,508],[830,496],[797,476]]},
  {color:neon, pts:[[883,527],[888,574],[929,598],[901,607]]}
];
function trace(ctx,pts,p,color,width){
  const f=p*(pts.length-1);
  const index=Math.min(Math.floor(f),pts.length-2);
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for(let i=1;i<=index;i++) ctx.lineTo(...pts[i]);
  const a=pts[index],b=pts[index+1];
  const k=f-index;
  const x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k;
  ctx.lineTo(x,y);
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
  return [x,y];
}
export default function render(ctx,s){
  const {t}=s;
  const fold=smooth(phase(t,2.54,3.52));
  const draft=phase(t,.1,2.48);
  const reveal=phase(t,2.62,3.53);
  glow(ctx,871,541,460,neon,.22);
  ctx.save();
  ctx.globalAlpha=1-reveal;
  text(ctx,'Ne',171,411,{size:134,color:'#ffb472',weight:740});
  text(ctx,'10  /  Neon',182,458,{...mono,size:26,color:cream});
  text(ctx,'把网页做漂亮',182,519,{size:42,weight:700,color:'#ffd4b6'});
  for(let x=600;x<1200;x+=34) line(ctx,x,304,x,752,'#f26e5b1f');
  for(let y=304;y<768;y+=34) line(ctx,600,y,1200,y,'#f26e5b1f');
  ctx.restore();
  ctx.save();
  ctx.globalAlpha=reveal;
  fillRound(ctx,286,274,1348,519,23,'#241c2a');
  strokeRound(ctx,286,274,1348,519,23,'#bc7b75',2);
  fillRound(ctx,286,274,1348,63,23,'#3a2634');
  [0,1,2].forEach(i=>circle(ctx,319+i*24,305,5,i===0?neon:'#a66d73'));
  text(ctx,'鹈鹕工作室',403,315,{size:28,weight:650,color:cream});
  text(ctx,'网页预览',1598,314,{size:25,color:'#edbb9e',align:'right'});
  fillRound(ctx,332,366,826,383,17,'#2b212b');
  strokeRound(ctx,332,366,826,383,17,'#653b4b',2);
  glow(ctx,803,553,253,'#b34c59',.41);
  text(ctx,'鹈鹕骑行记',374,438,{size:39,weight:750,color:'#ffe4c5'});
  text(ctx,'动画设置',1206,404,{size:29,weight:650,color:cream});
  ['车轮转速','线条粗细','霓虹亮度'].forEach((label,i)=>{
    const y=465+i*83;
    text(ctx,label,1206,y,{size:25,color:'#eed0c6'});
    line(ctx,1206,y+26,1561,y+26,'#68434e',5);
    const motion=i===0?Math.cos(t*3):Math.sin(t*3+i);
    const active=1337+i*48+27*motion;
    line(ctx,1206,y+26,active,y+26,neon,5);
    circle(ctx,active,y+26,9,cream);
  });
  fillRound(ctx,1204,691,357,47,12,'#ce614f');
  text(ctx,'播放动画',1383,723,{size:25,color:'#fff2e9',align:'center',weight:750});
  ctx.restore();
  const driftX=-152*fold, driftY=54*fold;
  const scale=1-.23*fold;
  const rotation=t*2.5+.46*fold*Math.sin(t*3);
  const strokeWidth=5+1.5*fold*Math.sin(t*3+1);
  ctx.save();
  ctx.translate(900+driftX,546+driftY);
  ctx.scale(scale,scale);
  ctx.translate(-900,-546);
  ctx.shadowColor='#ff5948';
  ctx.shadowBlur=19+7*fold*Math.sin(t*3+2);
  const wheel=phase(t,0,.73);
  for(const x of [760,997]){
    ctx.beginPath();
    ctx.arc(x,647,84,0,Math.PI*2*wheel);
    ctx.strokeStyle=neon;
    ctx.lineWidth=strokeWidth-1;
    ctx.stroke();
    if(wheel===1) for(let i=0;i<5;i++){
      const a=rotation+i*Math.PI*2/5;
      line(ctx,x,647,x+82*Math.cos(a),647+82*Math.sin(a),'#ff8b6480',2);
    }
  }
  let active=[760+84*Math.cos(wheel*Math.PI*2),647+84*Math.sin(wheel*Math.PI*2)];
  paths.forEach(({pts,color},i)=>{
    const p=phase(draft,.13+i*.13,.35+i*.13);
    if(p>0) active=trace(ctx,pts,p,color,strokeWidth);
  });
  if(draft===1) circle(ctx,981,351,5,'#fff1bb');
  ctx.restore();
  const hover=phase(t,2.73,3.83);
  const drawX=900+driftX+(active[0]-900)*scale;
  const drawY=546+driftY+(active[1]-546)*scale;
  s.spark(drawX+(1489-drawX)*hover,drawY+(655-drawY)*hover,{scale:.73-.15*fold,energy:1.25,turn:t*1.6,color:neon});
}
