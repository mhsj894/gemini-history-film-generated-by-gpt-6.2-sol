import { text } from '../kit/draw.mjs';

const paths = ['文字', '图片', '语音', '视频'];
const colors = ['#2871aa', '#765ba1', '#b45863', '#398270'];
function word(ctx, label, x, y, size=26, color='#d6ebff') {
  text(ctx,label,x,y,{size,color,weight:700});
}
export default function render(ctx, s) {
  const t=s.t, gather=Math.min(1,t/1.9), launch=Math.max(0,(t-4.7)/1.3);
  const cx=1200+315*launch, cy=510-95*launch;
  ctx.save();
  ctx.strokeStyle='#7394b76b';
  ctx.setLineDash([3,9]);
  ctx.strokeRect(105,257,1710,523);
  ctx.beginPath(); ctx.moveTo(510,256); ctx.lineTo(510,780); ctx.stroke();
  ctx.setLineDash([]);
  word(ctx,'分别处理',130,303,30,'#315675');
  word(ctx,'一个 AI 处理四种内容',550,303,30,'#315675');
  for(let i=0;i<3;i++){
    ctx.save();
    ctx.translate(305+Math.sin(t*3+i)*3.4,461+i*73); ctx.rotate((i-1)*.085 + Math.sin(t*5+i)*.012);
    ctx.fillStyle='#1c3658';ctx.fillRect(-143,-47,286,91);
    ctx.strokeStyle='#7394b7';ctx.strokeRect(-143,-47,286,91);
    word(ctx,['看图','读文字','听声音'][i],-119,13);
    ctx.restore();
  }
  ctx.save();ctx.translate(297,535);ctx.rotate(.15);
  ctx.fillStyle='#e8d79bb3';ctx.fillRect(-20,-133,44,247);
  ctx.restore();
  for(let i=0;i<4;i++){
    const y=374+i*90, start=682;
    word(ctx,paths[i],556,y+9,28,colors[i]);
    ctx.beginPath();ctx.moveTo(start,y);ctx.bezierCurveTo(878,y,cx-235,cy,cx,cy);
    ctx.lineWidth=3;ctx.strokeStyle=colors[i]+'af';ctx.stroke();
    const point=(t*.62+i*.19)%1;
    const x=(1-point)**3*start+3*(1-point)**2*point*878+3*(1-point)*point*point*(cx-235)+point**3*cx;
    const yy=((1-point)**3+3*(1-point)**2*point)*y+(3*(1-point)*point*point+point**3)*cy;
    ctx.fillStyle=colors[i];ctx.fillRect(x-4,yy-4,8,8);
  }
  ctx.save();ctx.translate(cx,cy);
  ctx.rotate(launch*.5);
  const facet = ctx.createLinearGradient(-185,-95,180,112);
  facet.addColorStop(0,'#9cccef74');facet.addColorStop(.55,'#f5efd592');facet.addColorStop(1,'#7895e468');
  ctx.strokeStyle='#3f6eaa';ctx.lineWidth=3;
  for(let i=0;i<3;i++){
    ctx.save();ctx.rotate(i*.13-.13);
    ctx.beginPath(); ctx.moveTo(0,-177+i*22);ctx.lineTo(178-i*19,112-i*15);
    ctx.lineTo(-178+i*19,112-i*15);ctx.closePath();
    ctx.globalAlpha=.40+i*.24;
    ctx.fillStyle=facet;ctx.fill();ctx.stroke();ctx.restore();
  }
  ctx.restore();
  const span = Math.max(0,1743-cx);
  const output = ctx.createLinearGradient(cx,cy,cx+Math.max(span,1),cy);
  output.addColorStop(0,'#f8fff9');output.addColorStop(1,'#4b90bee3');
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+span*gather,cy-65*launch-2);
  ctx.strokeStyle=output;ctx.lineWidth=5;ctx.stroke();
  s.spark(cx,cy,{scale:1.3+.45*gather,energy:.8+gather,turn:t*.25,color:'#4a8bd2'});
  for(let i=0;i<3;i++){
    const x=631+i*164;
    ctx.fillStyle=['#436d8c','#516e83','#657d83'][i];ctx.fillRect(x,720,146,43);
    text(ctx,['复杂任务','日常使用','手机端'][i],x+73,742,{size:25,color:'#fffae9',weight:700,align:'center',baseline:'middle'});
  }
  if(t>1.75&&t<4.9){
    const a=Math.min(1,(t-1.75)*4,(4.9-t)*4);
    ctx.save(); ctx.globalAlpha=a; ctx.translate(1570,608);
    ctx.rotate(-.08);
    ctx.fillStyle='#132a4a'; ctx.fillRect(-142,-33,276,127);
    ctx.strokeStyle='#80daff'; ctx.strokeRect(-142,-33,276,127);
    word(ctx,'剪刀石头布',-120,23,31);word(ctx,'演示经过剪辑',-120,60,24);
    ctx.save();ctx.translate(-142,-36);ctx.rotate(-.44*Math.exp(-((t-2.1)**2)*17));
    ctx.fillStyle='#c2e5ff';ctx.fillRect(0,-23,276,22);
    ctx.fillStyle='#345175';
    for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(i*30,0);ctx.lineTo(i*30+15,-23);ctx.lineTo(i*30+26,-23);ctx.lineTo(i*30+11,0);ctx.fill();}
    ctx.restore();
    ctx.translate(115,-78);ctx.rotate(-.6);
    ctx.strokeStyle='#ffc892';ctx.lineWidth=4;
    const cut=.23+.22*Math.sin(t*11);
    for(const d of [-1,1]){
      ctx.save();ctx.rotate(d*cut);ctx.beginPath();ctx.moveTo(44,0);ctx.lineTo(-33,0);ctx.lineTo(-48,8);ctx.stroke();
      ctx.beginPath();ctx.ellipse(-58,0,11,9,0,0,2*Math.PI);ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}
