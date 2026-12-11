import { line, fitText, fillRound, circle, poly } from '../kit/draw.mjs';
import { phase } from '../beat/timeline.mjs';
export default function render(c,s){
  const t=s.t, cross=phase(t,.2,5.9);
  c.save();
  fillRound(c,110,260,834,521,10,'#332137');
  fillRound(c,976,260,834,521,10,'#1d2152');
  const series=[[80,141,123,208,253,264,366],[53,125,168,150,253,267,354]];
  for(let i=0;i<2;i++){
    const x=133+i*865, tint=i?'#809dff':'#ee8f9d';
    fitText(c,i?'Claude 3.7 Sonnet':'GPT-4.5',x+18,309,440,{size:27,color:tint,weight:700,maxLines:1});
    for(let y=351;y<728;y+=57)line(c,x+5,y,x+776,y,tint+'47');
    for(let j=0;j<7;j++){
      const v=series[i][j], a=phase(t,j*.11,j*.11+.48), xx=x+24+j*107;
      c.fillStyle=tint+'33';c.fillRect(xx,733-v*a,65,v*a);
      line(c,xx,733-v*a,xx+65,733-v*a,tint,2);
    }
  }
  fitText(c,'榜单走势示意',1788,309,240,{size:24,color:'#bac6f2',align:'right',maxLines:1});
  const x=232+1470*cross, y=648-267*cross-51*Math.sin(Math.PI*cross);
  c.beginPath();c.moveTo(171,670);c.quadraticCurveTo(x*.63,436,x,y);
  c.strokeStyle='#f7b75b87';c.lineWidth=5;c.stroke();
  s.spark(x,y,{scale:1.45,energy:1.55,turn:t*.81,color:'#ffd780'});
  if(t>1.9&&t<4.8){
    const a=Math.min(1,(t-1.9)*6,(4.8-t)*6);
    c.save();c.globalAlpha=a;fillRound(c,776,457,370,292,20,'#17192c');
    poly(c,[[822,498],[1088,498],[1060,684],[857,684]],'#222441','#ce9ee8',3);
    fitText(c,'游戏可以玩了',960,486,328,{size:28,color:'#f9dab9',align:'center',weight:700,maxLines:1});
    for(const [i,[xx,yy]] of [[900,544],[991,513],[1024,592]].entries()){
      circle(c,xx,yy,24,'#4c3552',i===1?'#ffd17f':'#c69ef4',3);
      circle(c,xx,yy,10,'#25283f');
    }
    const q=phase(t,2.1,4.6);
    circle(c,1060-176*q,641-131*Math.sin(q*Math.PI),8,'#fff2bf');
    line(c,857,674,910,654+9*Math.sin(t*12),'#fea9bf',9);
    line(c,1060,674,1010,655,'#aabfff',9);
    c.restore();
  }
  fillRound(c,700,333,520,67,17,'#17192c');
  fitText(c,'你输入「做个弹球游戏」',960,378,476,{size:38,color:'#fff2d6',align:'center',weight:700,maxLines:1});
  c.restore();
}
