import { line, text, strokeRound, fillRound, circle } from '../kit/draw.mjs';
export default function render(c,s){
  const t=s.t;
  const label=(x,y,str,size=26,color='#93ffee')=>text(c,str,x,y,{size,color,weight:700});
  c.save(); fillRound(c,108,254,1704,538,18,'#0b252b');
  for(let x=128;x<1805;x+=31)line(c,x,270,x,771,'#164346');
  for(let y=273;y<772;y+=31)line(c,127,y,1789,y,'#164346');
  label(139,307,'边看边聊',32);
  label(139,754,'听你说');label(315,754,'开口回答');
  const aim=Math.min(1,Math.max(0,(t-.45)/2.05));const tx=1059+484*aim,ty=536-131*aim;
  for(let j=0;j<2;j++){
    c.beginPath();c.strokeStyle=j?'#56b1ff':'#6fffd6';c.lineWidth=2.8;
    for(let x=149;x<763;x+=3){
      const envelope=Math.sin((x-149)/614*Math.PI)**2;
      const y=432+j*155+envelope*(Math.sin(x*.033-t*7+j)*33+Math.sin(x*.097+t*10-j)*20);
      if(x===149)c.moveTo(x,y);else c.lineTo(x,y);
    }c.stroke();
  }
  c.lineWidth=9;c.strokeStyle='#62e8d3';
  strokeRound(c,840,361,360,219,69,'#62e8d3',8);
  strokeRound(c,1241,361,360,219,69,'#62e8d3',8);
  line(c,1199,445,1243,445,'#62e8d3',9);
  line(c,808,410,840,417,'#62e8d3',8);
  line(c,1601,417,1635,407,'#62e8d3',8);
  const exit=Math.max(0,(t-4.95)/1.05);
  s.spark(tx-56+210*exit,ty+63-86*exit,{scale:1.14,energy:1.15,turn:t*.45,color:'#8dffd8'});
  for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const x=tx+dx*35,y=ty+dy*31;
    line(c,x,y,x-dx*16,y,'#ffea9d',2);
    line(c,x,y,x,y-dy*16,'#ffea9d',2);
  }
  if(aim>=1)label(tx-58,ty-49,'找到眼镜',25,'#ffea9d');
  for(const [i,word] of ['看见物品','随时打断','记得位置'].entries()){
    const x=840+i*187;
    fillRound(c,x,665,171,57,7,'#18464d');
    circle(c,x+22,694,5,t>1.7+i*.18?'#abffd8':'#477072');
    label(x+42,703,word);
  }
  fillRound(c,1450,654,312,77,9,'#173840');
  c.beginPath();c.arc(1484,693,10,t*6,t*6+4.7);c.strokeStyle='#b7cfce';c.lineWidth=2;c.stroke();
  label(1509,686,'眼镜在哪？',26,'#cde3e3');
  label(1509,715,aim<1?'正在回想':'在书桌一角',24,'#b3c8c8');
  c.restore();
}
