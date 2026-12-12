// Web Audio: additive piano synthesis rendered to buffers (zero-latency playback)
(function(){
const M=window.MPP;
const DECAY=1; // piano ring time: lower = drier / less echo, higher = more sustain
let ctx,master,piano,music;const cache={},live=new Set();
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return 12*(+m[3]+1)+PC[m[1]]+(m[2]?1:0)};
const freq=m=>440*Math.pow(2,(m-69)/12); // A4 = 440 Hz
function synth(n){
  const sr=ctx.sampleRate,m=midi(n),f=freq(m);
  const len=(sr*(m<50?2.2:m<72?1.7:1.4))|0,out=new Float32Array(len);
  const Bi=5e-5*Math.pow(1.045,m-40);                  // string inharmonicity
  const tau0=DECAY*Math.min(1.9,Math.max(.7,1.5-(m-60)*.02));
  const TW=2*Math.PI/sr;
  for(let k=1;k<=16;k++){
    const fk=f*k*Math.sqrt(1+Bi*k*k);if(fk>Math.min(sr*.45,9000))break;
    const a=Math.pow(k,-1)*(k%8===0?.3:1),tau=tau0/(1+.5*(k-1));
    const d1=Math.exp(-1/(sr*tau)),d2=Math.exp(-1/(sr*tau*.18));
    const strings=k<=3?[.9996,1.0004]:[1],w0=TW*fk;
    for(let s=0;s<strings.length;s++){
      const w=w0*strings[s],ph=s*1.3,amp=a/strings.length;let e1=.72,e2=.28;
      for(let i=0;i<len;i++){out[i]+=amp*(e1+e2)*Math.sin(w*i+ph);e1*=d1;e2*=d2;}
    }
  }
  let y=0;const hn=(sr*.02)|0;                           // hammer thump
  for(let i=0;i<hn;i++){y+=.25*((Math.random()*2-1)-y);out[i]+=y*Math.exp(-i/(sr*.004))*.08;}
  const att=(sr*.004)|0,rel=(sr*.15)|0;let pk=0;
  for(let i=0;i<att;i++)out[i]*=i/att;
  for(let i=0;i<rel;i++)out[len-1-i]*=i/rel;
  for(let i=0;i<len;i++){const v=Math.abs(out[i]);if(v>pk)pk=v;}
  const sc=.55/pk,p=.4+(m-36)/72*.2,gl=Math.cos(p*Math.PI/2),gr=Math.sin(p*Math.PI/2);
  const buf=ctx.createBuffer(2,len,sr),L=buf.getChannelData(0),R=buf.getChannelData(1);
  for(let i=0;i<len;i++){const v=out[i]*sc;L[i]=v*gl*1.41;R[i]=v*gr*1.41;}
  return buf;
}
M.audio={
  init(){
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:"interactive"});
      const comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-12;comp.knee.value=18;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.2;
      master=ctx.createGain();piano=ctx.createGain();music=ctx.createGain();
      piano.connect(master);music.connect(master);master.connect(comp);comp.connect(ctx.destination);
      this.apply();
    }
    return ctx.state==="running"?Promise.resolve():ctx.resume();
  },
  get ctx(){return ctx},
  resume(){return ctx.resume()},suspend(){return ctx.suspend()},
  latency(){return (ctx.baseLatency||0)+(ctx.outputLatency||0)},
  apply(){
    const s=M.settings,t=ctx.currentTime;
    master.gain.setTargetAtTime(.9*s.master/100,t,.02);
    piano.gain.setTargetAtTime(s.piano/100,t,.02);
    music.gain.setTargetAtTime(s.music/100,t,.02);
  },
  async preload(names,cb){
    const todo=names.filter(n=>!cache[n]);
    for(let i=0;i<todo.length;i++){
      await new Promise(r=>setTimeout(r,0));
      cache[todo[i]]=synth(todo[i]);cb&&cb((i+1)/todo.length);
    }
  },
  play(n,o){
    o=o||{};const b=cache[n];if(!b)return;
    const s=ctx.createBufferSource(),g=ctx.createGain();
    s.buffer=b;g.gain.value=o.gain==null?.85:o.gain;
    s.connect(g);g.connect(o.bus==="music"?music:piano);
    s.start(o.when||0);live.add(s);s.onended=()=>live.delete(s);return s;
  },
  stopAll(){live.forEach(s=>{try{s.stop()}catch(e){}});live.clear()}
};
})();
