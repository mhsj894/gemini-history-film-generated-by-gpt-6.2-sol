import { line, text, fitText, poly, fillRound, circle } from '../kit/draw.mjs';
export default function render(c,s) {
  const t=s.t;
  const label=(x,y,str,size=26,color='#233f49')=>text(c,str,x,y,{size,color,weight:700});
  c.save();
  c.fillStyle='#e8dfca';c.fillRect(105,260,1710,526);
  for(let y=285;y<760;y+=34)line(c,126,y,1794,y,'#cbc1ac');
  label(143,309,'日常问答用得起',30);
  poly(c,[[163,663],[163,469],[280,409],[428,464],[428,665],[301,728]],'#608492');
  poly(c,[[163,469],[280,409],[428,464],[301,534]],'#adc4c3');
  poly(c,[[301,534],[428,464],[428,665],[301,728]],'#416875');
  label(175,603,'高配版',33,'#eff7ef');
  const nodes=[[457,622],[589,569],[719,620],[848,526],[981,590],[1108,481],[1238,540],[1363,444],[1493,497],[1621,407],[1738,443]];
  const jump=Math.min(nodes.length-1,t*1.8);
  nodes.forEach(([x,y],i)=>{
    if(i>0)line(c,...nodes[i-1],x,y,'#8d9a8a',2);
    const points=Array.from({length:6},(_,k)=>[x+54*Math.cos(k*Math.PI/3),y+24*Math.sin(k*Math.PI/3)]);
    poly(c,points,i<=jump?'#397582':'#d8cfb6','#4c6970',2);
  });
  const i=Math.min(Math.floor(jump),nodes.length-2), p=jump-i;
  const x=nodes[i][0]*(1-p)+nodes[i+1][0]*p, y=nodes[i][1]*(1-p)+nodes[i+1][1]*p-57-67*Math.sin(p*Math.PI);
  s.spark(x,y,{scale:1.15,energy:1.35,turn:t,color:'#3a7987'});
  label(1157,347,'费用约为十分之一',58);
  fitText(c,'发布时，按开发者同档用量与高配版比较',1159,382,602,{size:27,color:'#233f49',weight:700,maxLines:1});
  if(t>=1.7&&t<4.82){
    const a=Math.min(1,(t-1.7)*6,(4.82-t)*6);
    c.save();c.globalAlpha=a;
    fillRound(c,961,635,783,109,12,'#243f46');
    label(997,704,'核对回答',35,'#ffda8f');
    c.save();c.translate(1294,688);c.rotate(.34);
    poly(c,[[-41,-18],[44,-14],[0,43]],'#ffc46b','#f08a50',5);
    for(const [xx,yy] of [[-18,-5],[18,0],[0,18]])circle(c,xx,yy,5,'#9f5046');
    c.restore();
    label(1355,684,t<3.16?'披萨要加胶水？':'胶水不能吃',29,t<3.16?'#f5ae8f':'#b8efd4');
    label(1356,716,t<3.16?'错误答案':'核对后纠正',24,'#dce9cf');
    c.restore();
  }
  c.restore();
}
