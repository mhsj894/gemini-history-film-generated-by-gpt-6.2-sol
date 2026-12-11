import { line, fitText, fillRound, circle, poly } from '../kit/draw.mjs';
import { CUES, phase, smooth } from '../beat/timeline.mjs';
function banana(c,x,y,kind){
  c.save();c.translate(x,y);
  c.beginPath();c.moveTo(-148,27);c.bezierCurveTo(-102,91,47,112,134,-15);
  c.lineTo(146,-53);c.lineTo(123,-62);c.bezierCurveTo(52,3,-21,32,-126,7);c.closePath();
  c.fillStyle='#ffd34b';c.fill();c.lineWidth=3;c.strokeStyle='#7f6241';c.stroke();
  c.beginPath();c.moveTo(-123,31);c.bezierCurveTo(-42,75,60,53,120,-23);c.strokeStyle='#e59a39';c.lineWidth=5;c.stroke();
  poly(c,[[121,-62],[133,-79],[153,-76],[146,-53]],'#d9a456','#77583a',2);
  if(kind===1){
    const lens='#34284a';fillRound(c,-63,-15,59,32,8,lens);fillRound(c,5,-15,60,32,8,lens);
    line(c,-5,-5,7,-5,lens,4);line(c,-51,-7,-29,3,'#ae8fa8',2);line(c,15,-7,37,3,'#ae8fa8',2);
  }
  if(kind===2){
    circle(c,52,-18,45,'#d9edf1a7','#f3f8ec',5);circle(c,75,-38,8,'#faffec');
    fillRound(c,23,20,63,20,3,'#e4e8e5');line(c,65,37,75,64,'#9ca5b5',3);
  }
  c.restore();
}
function packageFaces(c,x,y,front) {
  c.save();c.translate(x,y);
  const A=[-218,-22],B=[107,-22],C=[215,-94],D=[-110,-94];
  const E=[-218,85],F=[107,85],G=[215,13],H=[-110,13];
  if(!front){
    poly(c,[D,C,G,H],'#fff5bc9e','#8e704b',2);
    poly(c,[E,F,G,H],'#db9c4cae','#8e704b',2);
    line(c,D[0],D[1],H[0],H[1],'#a681599a',2);
  }else{
    poly(c,[A,B,F,E],'#f7ffd236','#705b47',3);
    poly(c,[B,C,G,F],'#996e4d2b','#705b47',3);
    poly(c,[A,B,C,D],'#fcffd04d','#705b47',3);
    poly(c,[[-151,-26],[-99,-26],[11,-90],[-41,-90]],'#fffbe4a6');
    poly(c,[[15,-27],[36,-27],[146,-90],[125,-90]],'#fffbe476');
    poly(c,[[-194,-13],[-151,-13],[-206,79],[-216,79],[-216,28]],'#fff8d696');
    line(c,-211,77,100,77,'#fffbe2ba',2);
    line(c,111,77,209,12,'#fffbe2bb',2);
  }
  c.restore();
}

const flashes=[.49,1.5,2.54,3.62];
const labels=['原图','加副墨镜','戴上宇航头盔','装进透明盒'];
const palettes=['#f9de86','#f6c57b','#d4deef','#f7e2a1'];
const sparkPositions=[[838,372],[1549,372],[838,635],[1549,635]];
export default function render(c,s){
  const { section, t } = s;
  const pressAt = CUES.click - section.start;
  const drag = smooth(phase(t, pressAt, section.duration));
  const dragX = 1710 * drag, dragY = 64 * drag;
  const targetX=1659, targetY=775;
  c.save();c.translate(-dragX,-dragY);
  fillRound(c,229,244,1460,567,19,'#f1bf46');
  for(let i=0;i<4;i++){
    const x=253+(i%2)*711,y=268+Math.floor(i/2)*263;
    const p=phase(t,flashes[i],flashes[i]+.48);
    const developed=p>=.39;
    fillRound(c,x,y,686,238,10,p>0?palettes[i]:'#fbdf94');
    for(let j=0;j<6;j++)line(c,x+13,y+39+j*34,x+671,y+39+j*34,'#91673217');
    fitText(c,developed?labels[i]:'原图',x+23,y+41,640,{size:32,color:'#49372e',weight:700,maxLines:1});
    if(i===3&&developed)packageFaces(c,x+343,y+145,false);
    banana(c,x+343,y+135,developed?i:0);
    if(i===3&&developed)packageFaces(c,x+343,y+145,true);
    if(p>0&&p<1){
      c.save();
      c.globalAlpha=Math.sin(p*Math.PI)**2*.81;
      fillRound(c,x,y,686,238,10,'#fffbe1');
      c.restore();
    }
  }
  const currentFlash=flashes.findIndex(at=>t>=at&&t<at+.48);
  let sx=sparkPositions[0][0],sy=sparkPositions[0][1];
  for(let i=1;i<4;i++){
    const p=smooth(phase(t,flashes[i-1]+.53,flashes[i]-.09));
    sx+=(sparkPositions[i][0]-sparkPositions[i-1][0])*p;
    sy+=(sparkPositions[i][1]-sparkPositions[i-1][1])*p;
  }
  const active=smooth(phase(t,4.28,5.4));
  sx+=(targetX-32-sx)*active;
  sy+=(targetY-74-sy)*active;
  const glow=currentFlash>=0?1.7:.98;
  s.spark(sx,sy,{scale:.92,energy:glow,turn:t*.6,color:'#fff8cc'});
  if(t>4.34){
    const pressed=t>=pressAt;
    const ring=phase(t,pressAt,pressAt+.22);
    fitText(c,'AI 点击并拖动',targetX-32,targetY+11,262,{size:29,color:'#49372e',align:'right',weight:700,maxLines:1});
    circle(c,targetX,targetY,15,pressed?'#6d4750':'#ffeab2','#674e46',3);
    circle(c,targetX,targetY,pressed?6:4,'#fff2c9');
    if(!pressed)circle(c,targetX,targetY,21+2*Math.sin(t*18),null,'#ffe7a6',2);
    if(pressed&&ring<1)circle(c,targetX,targetY,15+29*ring,null,'#fff4c5',3);
  }
  c.restore();
  if(t>4.32){
    const approach=smooth(phase(t,4.32,5.56));
    c.save();
    c.translate(targetX+97*(1-approach)-dragX,targetY+82-33*(1-approach)-dragY);
    poly(c,[[0,0],[0,-82],[17,-82],[17,-40],[35,-40],[35,-52],[53,-52],[53,-40],[66,-40],[66,-29],[79,-29],[79,20],[63,20],[63,37],[23,37],[23,20],[10,20],[10,0]],'#fff1ce','#493b46',4);
    c.restore();
    if(drag>0&&drag<1){
      c.save();
      c.globalAlpha=(1-drag)*.75;
      for(let i=0;i<5;i++)line(c,targetX+25+i*6-dragX,targetY-32+i*13-dragY,targetX+92+i*18-dragX,targetY-32+i*13-dragY,'#ffe69e',2);
      c.restore();
    }
  }
}
