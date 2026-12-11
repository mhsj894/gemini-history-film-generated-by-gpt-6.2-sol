import {circle, fillRound, glow, line, poly, strokeRound, text} from '../kit/draw.mjs';
import {phase, smooth} from '../beat/timeline.mjs';

const mono={font:'mono'};
const cyan='#94dfff';
const lilac='#bbaaed';
const draftPages=['路线','住宿','预算'];

export default function render(ctx,s) {
  const {t}=s;
  const route=smooth(phase(t,2.03,3.17));
  const stamp=phase(t,3.41,3.77);
  const pulse=.56+.35*Math.sin(t*8);
  const x=502,y=527;
  glow(ctx,x,y,330,'#7369ff',.29);
  for(let layer=0;layer<3;layer++){
    const r=86+layer*91,count=layer===0?2:8;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate((layer-1)*.35);
    ctx.beginPath();
    ctx.ellipse(0,0,r,r*.69,0,0,Math.PI*2);
    ctx.strokeStyle=['#7ad7ffba','#8799efa0','#ac86fca0'][layer];
    ctx.lineWidth=2;
    ctx.stroke();
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count+t*(.8-layer*.17)*(layer===1?-1:1);
      const ex=r*Math.cos(a), ey=r*.69*Math.sin(a);
      glow(ctx,ex,ey,22,layer===2?lilac:cyan,pulse*.56);
      circle(ctx,ex,ey,5,layer===2?lilac:cyan);
    }
    ctx.restore();
  }
  text(ctx,'Ar',x,y+34,{size:108,align:'center',weight:750,color:'#e9e1ff'});
  text(ctx,'18  /  Argon',x,y+99,{...mono,size:24,align:'center',color:'#d8c8ff'});
  const arc=[];
  for(let i=0;i<10;i++) arc.push([x+180+i*35,y+97-i*17+Math.sin(t*34+i*4)*16]);
  poly(ctx,arc,null,'#b9a2ffad',3,false);
  fillRound(ctx,819,267,925,286,19,'#141a32');
  strokeRound(ctx,819,267,925,286,19,'#555887',2);
  text(ctx,'把长稿写完整',854,381,{size:43,weight:700,color:cyan});
  text(ctx,'三天旅行指南',856,434,{size:28,color:lilac});
  draftPages.forEach((heading,i)=>{
    const pageX=1172+i*178;
    const writing=phase(t,.23+i*.79,1.3+i*.79);
    const rows=[98,83,96,79,61];
    fillRound(ctx,pageX,307,145,201,11,'#202844');
    strokeRound(ctx,pageX,307,145,201,11,writing>0?'#819aca':'#505c80',2);
    text(ctx,heading,pageX+21,352,{size:26,weight:650,color:writing>0?'#e4eaff':'#9faec7'});
    rows.forEach((width,j)=>{
      const y=380+j*22;
      const written=phase(writing,j/rows.length,(j+1)/rows.length);
      line(ctx,pageX+21,y,pageX+21+width,y,'#3c4768',3);
      if(written>0) line(ctx,pageX+21,y,pageX+21+width*written,y,'#a2d7f3',3);
    });
  });
  fillRound(ctx,819,578,925,205,19,'#111727');
  strokeRound(ctx,819,578,925,205,19,'#47466d',2);
  text(ctx,'原有程序的请求自动转交',852,619,{size:29,weight:650,color:'#ded3fa'});
  text(ctx,'12 月 15 日起',1704,619,{size:24,color:'#becfff',align:'right'});
  line(ctx,1003,685,1542,685,'#505b86',3);
  if(route>0){
    const head=1003+539*route;
    line(ctx,1003,685,head,685,'#9be8ff',5);
    poly(ctx,[[head-15,676],[head,685],[head-15,694]],null,'#9be8ff',3,false);
  }
  circle(ctx,1003,685,23,'#221c49','#bca5f3',2);
  circle(ctx,1542,685,23,'#1a343e','#99d9ec',2);
  text(ctx,'Argon',1003,744,{...mono,size:26,color:lilac,align:'center'});
  text(ctx,'Carbon',1542,744,{...mono,size:26,color:cyan,align:'center'});
  if(stamp>0){
    ctx.save();
    ctx.globalAlpha=stamp;
    ctx.translate(1252,754);
    ctx.rotate(-.15);
    strokeRound(ctx,-138,-30,276,58,6,'#f597b5',3);
    text(ctx,'旧版退役',0,9,{size:29,color:'#f6aac0',align:'center',weight:700});
    ctx.restore();
  }
  const go=phase(t,1.46,2.03);
  s.spark(712+291*go+539*route,458+227*go,{scale:.95-.37*go,energy:1+pulse,turn:t*.66,color:go>0?cyan:lilac});
}
