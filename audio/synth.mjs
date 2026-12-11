import { BEAT, CUES, DURATION, SECTIONS } from '../src/beat/timeline.mjs';
import { seeded } from '../src/kit/draw.mjs';

export const SAMPLE_RATE = 48000;
const tau = Math.PI * 2;

// Partial ratios and relative levels. The cello, flute, and brass envelopes
// give the shared theme a different articulation even at the same pitch.
const voices = {
  sine: [[1, 1]],
  cello: [[1,.76],[2,.32],[3,.18],[4,.1],[5,.07]],
  celesta: [[1,.79],[2.01,.31],[3.03,.13],[4.19,.10]],
  glass: [[1,.76],[1.994,.23],[3.49,.10],[5.18,.08]],
  strings: [[1,.54],[.997,.28],[1.004,.31],[2,.18],[3,.08]],
  analog: [[1,.78],[2,.18],[3,.14],[4,.05]],
  brass: [[1,.71],[2,.26],[3,.24],[4,.13],[5,.08]],
  flute: [[1,.89],[2,.14],[3,.045]],
  bass: [[1,.9],[2,.24],[3,.11]],
  square: [[1,.82],[3,.29],[5,.14],[7,.08]],
  triangle: [[1,.89],[3,.12],[5,.06]],
  neon: [[1,.61],[.995,.31],[1.005,.29],[2,.23],[3,.13],[4,.08]],
  buzzer: [[1,.76],[2,.25],[4.02,.14],[7.04,.05]],
};
const articulation = {
  cello:[.115,.18,.34], celesta:[.008,.24,2.9], glass:[.005,.48,2.5],
  strings:[.23,.3,.12], analog:[.026,.16,.8], brass:[.055,.16,.65],
  flute:[.08,.16,.32], bass:[.014,.08,1.5], square:[.009,.05,.9],
  triangle:[.008,.07,.9], neon:[.034,.19,.58], buzzer:[.02,.08,1.2],
  sine:[.025,.16,.78],
};
const hz = note => 440 * 2 ** ((note - 69) / 12);
const motif = [
  [0,69,.74],[.75,74,.42],[1.25,72,.3],[1.5,76,.45],
  [2,74,.74],[2.75,69,.44],[3.25,67,.26],[3.5,71,.46],
  [4,72,.62],[4.75,76,.46],[5.25,74,.25],[5.5,69,.5],
];
const harmony = [
  [50,57,62,65,69],
  [46,53,58,62,65],
  [48,55,60,64,67],
];
const orchestrations = [
  ['sine','analog','sine'], ['glass','strings','cello'], ['celesta','analog','bass'],
  ['buzzer','strings','sine'], ['triangle','cello','bass'], ['brass','analog','bass'],
  ['flute','strings','cello'], ['analog','celesta','bass'], ['square','triangle','triangle'],
  ['celesta','strings','bass'], ['analog','buzzer','cello'], ['glass','glass','sine'],
  ['celesta','strings','bass'], ['triangle','analog','sine'], ['neon','strings','bass'],
  ['brass','strings','bass'],
];

export function synthesizeTrack(sampleRate = SAMPLE_RATE) {
  if (!Number.isInteger(sampleRate) || sampleRate <= 0) {
    throw new RangeError('Expected a positive integer sample rate.');
  }
  const frames = Math.ceil(DURATION * sampleRate);
  const pcm = new Float32Array(frames * 2);
  const random = seeded(0x67a5ce21);

  function mix(start, duration, level, pan, synth) {
    const begin = Math.round(start * sampleRate);
    const end = Math.min(frames, begin + Math.ceil(duration * sampleRate));
    const angle = (1 + pan) * Math.PI / 4;
    const left = Math.cos(angle) * level;
    const right = Math.sin(angle) * level;
    for (let i = Math.max(0, begin); i < end; i++) {
      const t = (i - begin) / sampleRate;
      const signal = synth(t);
      pcm[2*i] += signal * left;
      pcm[2*i + 1] += signal * right;
    }
  }

  function note(start, length, pitch, voice, level, pan=0, tape=1) {
    const [attack, release, decay] = articulation[voice];
    const fundamental = hz(pitch) * tape;
    const partials = voices[voice].filter(([ratio]) => ratio * fundamental < sampleRate * .44);
    mix(start, length + release, level, pan, t => {
      const onset = Math.min(1,t/attack);
      const tail = Math.max(0,Math.min(1,1-(t-length)/release));
      const envelope = onset * onset * tail * tail * Math.exp(-decay * t);
      const vibrato = voice === 'cello' || voice === 'flute' ? .048*Math.sin(tau*5.1*t)*Math.min(1,t*5) : 0;
      const wow = tape < 1 ? .14*Math.sin(tau*.76*t)+.038*Math.sin(tau*5.2*t) : 0;
      const cycle = tau * fundamental * t + vibrato + wow;
      let sum = 0;
      for (const [ratio, gain] of partials) {
        sum += gain * Math.sin(ratio * cycle) / (1 + t * (ratio-1) * .35);
      }
      return sum * envelope;
    });
  }

  function sweep(start, duration, from, to, level, pan=0, harmonic=0) {
    mix(start,duration,level,pan,t=>{
      const p=Math.min(1,t/duration);
      const env = Math.sin(Math.PI*p) ** .8;
      const cycle=tau*(from*t+(to-from)*t*t/(2*duration));
      return env*(Math.sin(cycle)+harmonic*Math.sin(2*cycle));
    });
  }

  function noise(start, duration, level, pan=0, mode='tap') {
    let slow=0, fast=0;
    mix(start,duration,level,pan,t=>{
      const w=random()*2-1;
      slow+=.031*(w-slow);
      fast+=.24*(w-fast);
      const p=Math.min(1,t/duration);
      if(mode==='wave'){
        const swell=Math.sin(Math.PI*p)**1.4*(.64+.36*Math.sin(tau*.81*t)**2);
        return (2.3*slow+.65*fast)*swell;
      }
      if(mode==='page')return (fast-.35*slow)*Math.sin(Math.PI*p)**1.2*(1+.22*Math.sin(tau*38*t));
      if(mode==='hiss')return (w*.34+fast)*Math.sin(Math.PI*p)**2;
      return (w*.67 + fast) * Math.min(1,t*1900) * Math.exp(-7.5*p);
    });
  }

  function kick(time, level=.08) {
    mix(time,.23,level,0,t=>{
      const phase=tau*(43*t+2.9*(1-Math.exp(-t*31)));
      return Math.sin(phase)*Math.min(1,t*650)*Math.exp(-t*21);
    });
  }

  function boundary(time, root=50, powerful=false) {
    kick(time,powerful?.14:.075);
    note(time,.15,root+24,'glass',powerful?.12:.052,-.12);
    noise(time,.09,powerful?.07:.032,.17);
  }

  function music(section) {
    const {start,index}=section;
    const [lead,pad,bass]=orchestrations[index-1];
    for(const [offset,pitch,life] of motif){
      const winter=index===10&&offset>=2;
      const transpose=index===12?12:index===13?-12:0;
      const leadSound=winter?'sine':lead;
      note(start+offset,life*(index===9?.72:.86),pitch+transpose-(winter?24:0),leadSound,
        winter?.107:.18,index===7?.27:-.12,index===10&&offset<2?.7937:1);
      if(index===16)note(start+offset+.013,life*.77,pitch-12,'flute',.09,.34);
    }
    harmony.forEach(([root,...chord],bar)=>{
      const at=start+2*bar;
      const winter=index===10&&bar!==0;
      for(const [i,pitch] of chord.entries()){
        const octave=index===9&&i===3?12:0;
        note(at+i*.026,1.65,pitch+octave-(winter?12:0),winter?'sine':pad,
          winter?.041:.049,(i-1.5)*.35,index===10&&!winter?.7937:1);
      }
      for(let k=0;k<4;k++){
        const when=at+k*BEAT;
        const step=k===2?7:k===3?12:0;
        note(when,k===0?.36:.22,root-12+step,winter?'sine':bass,k===0?.15:.084);
        if(k%2===0)kick(when,index===6||index===15?.11:.066);
        if(k%2===1&&[3,6,8,9,14,15,16].includes(index))noise(when,.12,.083,.22);
      }
      if([3,8,9,14,15,16].includes(index)){
        const steps=index===14?32:16;
        for(let k=0;k<steps;k++){
          const pitch=chord[(k+(k>>2))%chord.length]+(k%8<4?12:24);
          const on=at+2*k/steps;
          note(on,1.5/steps,pitch,index===9?'square':index===15?'neon':index===8?'analog':'celesta',k%4===0?.053:.025,(k%4-1.5)*.22);
          if(index===8&&k%2===1)noise(on,.04,k%4===1?.067:.039,-.28);
        }
      }
    });
    boundary(start,harmony[(index-1)%3][0],index===6||index>=15);
  }

  note(0,.64,50,'cello',.13,-.21);
  note(.52,.29,69,'celesta',.15,.33);
  note(.77,.24,72,'celesta',.09,-.27);
  for(const [offset,pitch,life] of motif){
    if(offset>=4)break;
    note(1+offset,life,pitch,'celesta',.21,.24);
    note(1+offset+.09,life*.95,pitch-12,'cello',.09,-.28);
  }
  harmony.slice(0,2).forEach(([root,...chord],i)=>{
    note(1+2*i,1.76,root-12,'cello',.19,-.26);
    chord.slice(0,3).forEach((pitch,j)=>note(1+2*i+j*.034,1.74,pitch,'strings',.043,(j-1)*.31));
  });
  sweep(CUES.introReveal-.39,.52,155,483,.068);
  note(CUES.introReveal,.54,86,'glass',.15,.27);
  SECTIONS.slice(1,-1).forEach(music);

  // Foley and scene effects share the renderer's cue clock.
  noise(CUES.clap,.16,.33,-.27);
  noise(CUES.clap+.047,.11,.17,.29);
  kick(CUES.clap,.14);
  noise(CUES.clap+.37,.10,.14,.46);
  for(let i=0;i<3;i++)sweep(CUES.sonar+i*.47,.31,985,655,.144/(1+i*.31),-.54+i*.51,.14);
  note(CUES.sonar+1.28,.49,84,'glass',.16,.23);
  note(CUES.io,.46,81,'celesta',.27,.27);
  note(CUES.io+.21,.35,86,'celesta',.17,-.16);
  noise(CUES.io+.7,.19,.17,.36,'page');
  sweep(CUES.duplex,.43,155,310,.16,-.66,.33);
  sweep(CUES.duplex+.26,.49,560,370,.14,.67,.23);
  sweep(CUES.duplex+.62,.75,435,1410,.085,.08,.19);
  for(let i=0;i<12;i++)noise(CUES.press+i*.098+(i%4)*.013,.07,i%4===0?.19:.094,(i%3-1)*.42);
  noise(CUES.press+1.24,.52,.22,.3,'page');
  note(CUES.press+1.72,.31,76,'celesta',.10,-.21);
  [74,78,81,86].forEach((pitch,i)=>note(CUES.arcade+i*.123,.28+i*.05,pitch,i===3?'glass':'brass',.19,(i-1.5)*.21));
  for(let i=0;i<3;i++)sweep(CUES.arcade+.63+i*.2,.13,686+i*155,1114+i*181,.114,(i-1)*.64);
  noise(CUES.wave,4.73,.35,-.64,'wave');
  noise(CUES.wave+.27,4.7,.29,.69,'wave');
  sweep(CUES.wave+.94,.55,860,520,.069,.63,.23);
  sweep(CUES.wave+1.48,.42,790,505,.051,.29,.26);
  noise(CUES.click,.084,.29,.49);
  sweep(CUES.click+.08,.31,762,358,.10,.46,.18);
  for(let i=0;i<9;i++){
    noise(CUES.terminal+i*.086,.051,.086,(i%3-1)*.55);
    note(CUES.terminal+i*.086,.035,76+(i*7)%15,'triangle',.078,.28);
  }
  noise(CUES.winter-.38,.72,.19,-.18,'hiss');
  sweep(CUES.winter,.83,196,43,.21,.02);
  sweep(CUES.fracture-.73,.77,105,1660,.21,-.08,.09);
  for(let i=0;i<4;i++)noise(CUES.fracture+i*.032,.33+i*.044,.28/(1+i*.58),(i-1.5)*.52);
  [85,91,97,101,109].forEach((pitch,i)=>note(CUES.fracture+i*.037,.2,pitch,'glass',.114,(i-2)*.43));
  [0,.5,1].forEach((offset,i)=>{
    noise(CUES.argon+offset,.05,.16,(i-1)*.5);
    note(CUES.argon+offset,.16,82-i*4,'glass',.12,(1-i)*.4);
  });
  sweep(CUES.argonOff,1.1,653,91,.245,.11,.39);
  [74,81,86,90].forEach((pitch,i)=>note(CUES.carbon+i*.14,.385,pitch,'glass',.158,(i-1.5)*.4));
  kick(CUES.carbon,.155);
  for(let i=0;i<12;i++)note(CUES.hydrogen+i*.055,.05,74+([0,2,5,9,12,17][i%6]),'triangle',.054,(i%4-1.5)*.43);
  [43,55,62,74].forEach((pitch,i)=>note(CUES.neon+i*.09,.44,pitch,'neon',.117,(i-1.5)*.29));
  [50,62,69,77].forEach((pitch,i)=>note(CUES.meow-.28+i*.043,.73,pitch,i%2===0?'brass':'glass',.104,(i-1.5)*.4));
  mix(CUES.meow,1.03,.236,.08,t=>{
    const env=Math.min(1,t*19)*Math.max(0,1-t/1.03)**1.1;
    const cycle=tau*(383*t+142*(1-Math.cos(Math.PI*t/1.03)))+.4*Math.sin(tau*9*t);
    return env*(Math.sin(cycle)+.43*Math.sin(cycle*2)+.19*Math.sin(cycle*3));
  });

  const outro=SECTIONS.at(-1).start;
  for(let i=0;i<3;i++){
    const base=outro+i*6;
    for(const [offset,pitch,life] of motif){
      if(base+offset>=CUES.lastChime)continue;
      note(base+offset,life,pitch,'celesta',.16,.27);
      note(base+offset+.025,life*.92,pitch-12,i===0?'cello':'brass',i===2?.09:.12,-.25);
      if(i===1)note(base+offset+.07,life*.65,pitch+12,'flute',.072,-.37);
    }
    harmony.forEach(([root,...chord],bar)=>{
      const at=base+2*bar;
      if(at>=CUES.lastChime) return;
      const length=Math.min(1.73,CUES.lastChime-at-.11);
      note(at,length,root-12,'cello',.14,-.12);
      chord.forEach((pitch,j)=>note(at+j*.024,length,pitch,'strings',.046,(j-1.5)*.4));
      if(i<2)kick(at,.069);
    });
  }
  boundary(outro,50,true);
  CUES.elements.forEach((time,i)=>{
    note(time,.55,[74,81,84,88][i],'glass',.232,(i-1.5)*.43);
    sweep(time,.52,250+i*35,438+i*45,.09,(1.5-i)*.35);
  });
  note(CUES.lastChime,1.04,86,'glass',.38,.09);
  note(CUES.lastChime+.016,.97,98,'celesta',.115,-.23);

  // Short cross-channel reflections for space, followed by a smooth ceiling.
  const tapL=Math.floor(sampleRate*.069)*2;
  const tapR=Math.floor(sampleRate*.111)*2;
  for(let i=0;i<pcm.length;i+=2){
    if(i>=tapL)pcm[i]+=.115*pcm[i-tapL+1];
    if(i>=tapR)pcm[i+1]+=.108*pcm[i-tapR];
  }
  for(let frame=0;frame<frames;frame++){
    const i=frame*2;
    const edge=Math.min(1,(frames-1-frame)/(sampleRate*.18),frame/(sampleRate*.014));
    const stereoPeak=Math.max(Math.abs(pcm[i]),Math.abs(pcm[i+1]));
    const level=stereoPeak>.68?.68+.255*Math.tanh((stereoPeak-.68)/.255):stereoPeak;
    const gain=(stereoPeak===0?1:level/stereoPeak)*edge;
    pcm[i]=edge===0?0:pcm[i]*gain;
    pcm[i+1]=edge===0?0:pcm[i+1]*gain;
  }
  return pcm;
}
