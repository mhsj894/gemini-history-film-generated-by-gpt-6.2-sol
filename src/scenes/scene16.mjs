import {circle, fillRound, glow, line, strokeRound, text} from '../kit/draw.mjs';
import {phase, smooth} from '../beat/timeline.mjs';

const mono={font:'mono'};
const gold='#ffe096';
const atoms=[
  {mark:'H',job:'快做小任务',color:'#ff9bd5',angle:3.4},
  {mark:'C',job:'解难题',color:'#a2e8ea',angle:2.15},
  {mark:'Ne',job:'设计网页',color:'#ffab7e',angle:.81},
  {mark:'Ar',job:'写长稿',color:'#c1b7fa',angle:-.46}
];
export default function render(ctx,s) {
  const {t}=s;
  const align=smooth(phase(t,1.63,3.3));
  const signal=phase(t,2.47,3.9);
  const audio=phase(t,2.16,2.55);
  const reply=smooth(phase(t,2.55,2.85));
  const cat=smooth(phase(t,1.61,2.49));
  const hubX=678,hubY=532;
  glow(ctx,hubX,hubY,415,gold,.2+.1*cat);
  ctx.save();
  ctx.translate(hubX,hubY);
  for(const [rx,ry,alpha] of [[337,222,.5],[264,167,.22],[177,111,.3]]) {
    ctx.beginPath();
    ctx.ellipse(0,0,rx,ry,-.15,0,Math.PI*2);
    ctx.strokeStyle=`rgba(255,209,126,${alpha*(1-align*.55)})`;
    ctx.lineWidth=1.4;
    ctx.stroke();
  }
  ctx.restore();
  atoms.forEach(({mark,job,color,angle},i)=>{
    const a=angle+(Math.min(t,1.63)-1.63)*.38;
    const dx=304*Math.cos(a);
    const dy=213*Math.sin(a);
    const x=hubX+dx+(395+i*170-hubX-dx)*align;
    const y=hubY+dy+(725-hubY-dy)*align;
    line(ctx,hubX,hubY,x,y,color+'52',2);
    glow(ctx,x,y,70,color,.3);
    circle(ctx,x,y,45,'#232235',color,2);
    text(ctx,mark,x,y+12,{size:38,color,align:'center',weight:750});
    text(ctx,job,x,y+79,{size:25,color,align:'center',weight:650});
  });
  fillRound(ctx,287,270,205,62,12,'#382d39');
  fillRound(ctx,590,270,205,62,12,signal>.9?'#795139':'#382d39');
  line(ctx,493,301,580,301,'#d0a779',2);
  line(ctx,572,294,580,301,'#d0a779',2);
  line(ctx,572,308,580,301,'#d0a779',2);
  if(signal>0) circle(ctx,493+87*signal,301,6,gold);
  text(ctx,'先列计划',389,311,{size:29,color:'#f4ddb3',align:'center',weight:650});
  text(ctx,'分工去做',692,311,{size:29,color:'#ffe7c0',align:'center',weight:650});
  const sparkX=hubX-87*cat;
  s.spark(sparkX,hubY-3+Math.sin(t*4)*7,{scale:1.42+cat*.62,energy:1.05+cat*.48,turn:t*.72*(1-cat),color:gold,cat:cat>.45});
  const cardX=1231;
  fillRound(ctx,cardX,284,515,475,24,'#221f2b');
  strokeRound(ctx,cardX,284,515,475,24,'#ad8755',2);
  text(ctx,'开口就能聊',cardX+32,344,{size:37,weight:750,color:gold});
  text(ctx,'Gemini Live',cardX+483,342,{...mono,size:22,align:'right',color:'#e7c5a1'});
  line(ctx,cardX+31,368,cardX+484,368,'#765f45',2);
  fillRound(ctx,cardX+32,395,240,55,12,'#382d39');
  text(ctx,'明天要带伞吗？',cardX+152,430,{size:26,color:'#f3dfc1',align:'center'});
  if(reply>0){
    ctx.save();
    ctx.globalAlpha*=reply;
    fillRound(ctx,cardX+292,395,191,55,12,'#624433');
    text(ctx,'我帮你查查',cardX+388,430,{size:25,color:'#ffecca',align:'center'});
    ctx.restore();
  }
  const waveformX=cardX+35;
  for(let i=0;i<52;i++){
    const h=4+audio*(5+22*Math.abs(Math.sin(i*.43-t*7)*Math.cos(i*.17+t*4)));
    line(ctx,waveformX+i*8.7,500-h,waveformX+i*8.7,500+h,i%4?gold:'#f0a28c',3);
  }
  text(ctx,audio===1?'0.39 秒':'—',cardX+32,590,{...mono,size:55,color:'#fff0cb',weight:750});
  text(ctx,'开口回应',cardX+270,562,{size:29,weight:650,color:'#f7dfbd'});
  text(ctx,'官方测试',cardX+270,595,{size:24,color:'#dcb9a1'});
  line(ctx,cardX+31,622,cardX+484,622,'#70604c',2);
  text(ctx,'实时翻译',cardX+33,667,{size:28,color:'#f3d9aa'});
  text(ctx,'Live Translate',cardX+483,667,{...mono,size:22,color:'#ddc3a3',align:'right'});
  text(ctx,'70 多种语言',cardX+33,718,{size:39,color:gold,weight:700});
  if(cat>0){
    const badge=phase(cat,.43,.77);
    if(badge>0){
      ctx.save();
      ctx.globalAlpha*=badge;
      fillRound(ctx,sparkX-74,641,148,47,20,'#49352e');
      strokeRound(ctx,sparkX-74,641,148,47,20,'#d3a663',1.6);
      text(ctx,'极其猫',sparkX,672,{size:25,color:gold,align:'center',weight:700});
      ctx.restore();
    }
    for(let i=0;i<5;i++) {
      const travel=phase(t,2.09+i*.44,4.83+i*.27);
      const x=sparkX+109+Math.sin(i*2.9+t*3)*27+i*29;
      const y=hubY-35-travel*(133+i*14);
      if(travel>0){
        ctx.save();
        ctx.globalAlpha=cat*(1-travel*.51);
        text(ctx,'♥',x,y,{size:25+6*(i%3),color:i%2?'#ffc3a1':gold,align:'center'});
        ctx.restore();
      }
    }
  }
  const like=phase(t,4.1,4.66);
  if(like>0){
    ctx.save();
    ctx.globalAlpha*=like;
    const y=443+13*(1-like);
    fillRound(ctx,876,y,260,61,24,'#493631');
    strokeRound(ctx,876,y,260,61,24,'#cb986b',1.7);
    text(ctx,'♥',908,y+39,{size:23,color:'#ffc1a2',align:'center'});
    text(ctx,'极其猫封神',1032,y+39,{size:27,color:gold,align:'center',weight:700});
    ctx.restore();
  }
}
