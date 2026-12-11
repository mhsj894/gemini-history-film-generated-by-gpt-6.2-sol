import {fillRound, fitText, line, poly, strokeRound, text} from '../kit/draw.mjs';
import {phase, smooth} from '../beat/timeline.mjs';

const mono={font:'mono'};
function cursor(ctx,x,y,c) {
  poly(ctx,[[x,y],[x+5,y+31],[x+12,y+22],[x+20,y+29],[x+25,y+25],[x+17,y+17],[x+29,y+14]],c,'#091724',1.4);
}
export default function render(ctx,s) {
  const {t}=s;
  const cold=smooth(phase(t,1.79,2.21));
  if(cold<1) {
    ctx.save();
    ctx.globalAlpha*=1-cold;
    fillRound(ctx,148,257,1624,552,26,'#432d25');
    strokeRound(ctx,148,257,1624,552,26,'#ae7754',4);
    const frame=ctx.createLinearGradient(250,300,1630,768);
    frame.addColorStop(0,'#7d594e');
    frame.addColorStop(.53,'#b18762');
    frame.addColorStop(1,'#413930');
    fillRound(ctx,181,292,1558,481,16,frame);
    for(let i=0;i<7;i++) {
      const floor=469+i*28;
      poly(ctx,[[181,floor+32],[427+i*144,floor-96],[917+i*42,floor+4],[1739,floor+30],[1739,773],[181,773]],i%2?'#634f49':'#705446');
    }
    for(let y=299;y<768;y+=5) line(ctx,190,y,1730,y,'#19101350',1);
    for(let j=0;j<6;j++) {
      const y=316+((74*j+t*(80+j*12))%425);
      line(ctx,201,y,1718,y,'#efd9ad38',j%2+1);
    }
    fitText(ctx,'AI 快进找片段',225,352,635,{size:42,color:'#fff0cc',weight:700,maxLines:1});
    const p=Math.min(1,t/1.42);
    const seconds=Math.floor(6138*p);
    const code=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    text(ctx,code,1670,713,{...mono,size:68,color:'#fff1d5',align:'right'});
    s.spark(945,524,{scale:1.08,energy:.68,turn:t*.8,color:'#f6d691'});
    ctx.restore();
  }
  if(cold<=0) return;
  ctx.save();
  ctx.globalAlpha*=cold;
  const panels=[
    {x:192,y:276,w:435,h:481,name:'GPT-6.1 Sol',color:'#9bcfff'},
    {x:693,y:381,w:534,h:383,name:'Gemini 3.8',color:'#99adc4'},
    {x:1293,y:276,w:435,h:481,name:'Claude Opus 5.5',color:'#e2a996'}
  ];
  panels.forEach(({x,y,w,h,name,color},i)=>{
    const tone=ctx.createLinearGradient(x,y,x+w,y+h);
    tone.addColorStop(0,i===1?'#232838':'#223246');
    tone.addColorStop(1,'#0b111f');
    poly(ctx,[[x,y+40],[x+w-83,y],[x+w,y+41],[x+w,y+h-43],[x+74,y+h],[x,y+h-29]],tone,color+'91',2);
    for(let k=1;k<9;k++) line(ctx,x+16,y+57+k*28,x+w-15,y+57+k*28,color+'22',1);
    fitText(ctx,name,x+w/2,y+h-73,w-58,{size:32,color,align:'center',weight:650,maxLines:1});
  });
  fitText(ctx,'观众转去看 GPT 和 Claude',960,329,604,{size:40,color:'#e1edff',align:'center',weight:700,maxLines:1});
  const scan=phase(t,2.1,5.8);
  for(let i=0;i<12;i++){
    const side=i%2===0?-1:1;
    const progress=phase(scan,.046*i,.34+.046*i);
    const x=960+side*(250+progress*(85+i*19));
    const y=775-progress*417+(i%6)*16;
    cursor(ctx,x,y,i%2===0?'#bae6ff':'#f2c8ad');
  }
  const dot='.'.repeat(1+Math.floor(t*4)%3);
  fitText(ctx,'版本号示意',960,449,420,{size:24,color:'#b1bed7',align:'center',maxLines:1});
  text(ctx,t>3.25 ? '3.89'+dot : '3.8',960,540,{...mono,size:91,color:'#9cadd6',align:'center',weight:700});
  s.spark(960,609,{scale:.6,energy:.25+.16*Math.sin(t*7),turn:.2,color:'#99a4cb'});
  ctx.restore();
}
