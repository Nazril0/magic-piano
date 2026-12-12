(function(){
const M=window.MPP,$=id=>document.getElementById(id);
const cv=$("cv"),g=cv.getContext("2d",{alpha:false});
const LEAD=2.4,WIN=.40,MAXMISS=15;
const RING_MS=900,PAUSE_MS=500; // delay after the last tile before the surprise (ms)
let W,H,dpr,laneW,hitY,tileH,speed,state="idle",raf,tiles,t0p,pausedAt;
let score,combo,maxCombo,cnt,miss,judged,wsum,flash,bad,pops;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const songT=()=>(performance.now()-t0p)/1000;
function resize(){
  const r=cv.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2.5);
  W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;
  laneW=W/4;hitY=H*.76;tileH=H*.2;speed=H*.5;
}
addEventListener("resize",()=>{if(state==="play"||state==="pause"||state==="ending")resize()});
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function hud(){
  $("score").textContent=score;$("combo").textContent=combo>1?combo+" combo":"";
  $("life").style.width=Math.max(0,100*(1-miss/MAXMISS))+"%";
}
function start(){
  M.show("game");resize();M.audio.stopAll();
  tiles=M.song.notes.map(n=>({t:n.t,lane:n.lane,note:n.n,s:0,at:0}));
  score=combo=maxCombo=miss=judged=wsum=0;cnt={p:0,g:0,o:0};flash=[-9,-9,-9,-9];bad=[-9,-9,-9,-9];pops=[];
  $("pauseOv").classList.remove("on");hud();state="loading";
  M.audio.resume().then(()=>{
    const A=M.audio,a0=A.ctx.currentTime+LEAD;
    M.song.accomp.forEach(e=>A.play(e.n,{bus:"music",gain:e.g,when:a0+e.t}));
    t0p=performance.now()+LEAD*1000+A.latency()*1000; // line visuals up with what is heard
    state="play";raf=requestAnimationFrame(frame);
  });
}
function frame(){
  if(state!=="play"&&state!=="ending")return;
  raf=requestAnimationFrame(frame);
  if(state==="play")update();
  draw();
}
function update(){
  const t=songT();
  for(const k of tiles){
    if(k.s===0&&t-k.t>WIN){k.s=2;judged++;combo=0;miss++;M.vibrate(25);hud();}
    if(k.t-t>1)break;
  }
  if(miss>=MAXMISS)return over();
  if(t>tiles[tiles.length-1].t+.15)finish();
}
function tap(lane){
  const t=songT();let best=null,bd=9;
  for(const k of tiles){
    if(k.s===0&&k.lane===lane){const d=Math.abs(k.t-t);if(d<bd){bd=d;best=k}}
    if(k.t-t>1)break;
  }
  if(best&&bd<=WIN){
    best.s=1;best.at=t;
    const q=bd<.13?["Perfect",1,100,"p"]:bd<.25?["Good",.8,70,"g"]:["Okay",.5,40,"o"];
    combo++;if(combo>maxCombo)maxCombo=combo;
    score+=q[2]+Math.min(combo,50)*2;wsum+=q[1];judged++;cnt[q[3]]++;
    M.audio.play(best.note,{gain:.9});
    flash[lane]=t;pops.push({x:(lane+.5)*laneW,y:hitY-tileH*.7,txt:q[0],t});
    M.vibrate(8);hud();
  }else flash[lane]=t;
}
cv.addEventListener("pointerdown",e=>{
  if(state!=="play")return;e.preventDefault();
  const r=cv.getBoundingClientRect();
  tap(Math.max(0,Math.min(3,Math.floor((e.clientX-r.left)/laneW))));
},{passive:false});
function draw(){
  const t=songT();
  g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#fff";g.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){
    let f=t-flash[i];if(f>=0&&f<.35){g.fillStyle="rgba(0,0,0,"+.08*(1-f/.35)+")";g.fillRect(i*laneW,0,laneW,H)}
    f=t-bad[i];if(f>=0&&f<.35){g.fillStyle="rgba(255,59,48,"+.16*(1-f/.35)+")";g.fillRect(i*laneW,0,laneW,H)}
  }
  g.fillStyle="#ececec";for(let i=1;i<4;i++)g.fillRect(i*laneW-.5,0,1,H);
  g.fillRect(0,hitY,W,1);
  for(const k of tiles){
    const y=hitY-(k.t-t)*speed;
    if(y+tileH/2<0)break;if(y-tileH/2>H)continue;
    let col="#000";
    if(k.s===1){const a=1-(t-k.at)/.3;if(a<=0)continue;col="rgba(0,0,0,"+.16*a+")"}
    else if(k.s===2)col="#ffd0cc";
    g.fillStyle=col;rr(k.lane*laneW+3,y-tileH/2,laneW-6,tileH-4,10);g.fill();
  }
  pops=pops.filter(p=>t-p.t<.6);
  g.font="700 15px system-ui,sans-serif";g.textAlign="center";
  for(const p of pops){g.fillStyle="rgba(0,0,0,"+(1-(t-p.t)/.6)+")";g.fillText(p.txt,p.x,p.y-(t-p.t)*40)}
  if(t<-.2){g.fillStyle="#8a8a8a";g.font="600 16px system-ui,sans-serif";g.fillText("Tap the black tiles",W/2,H*.45)}
}
function results(failed){
  const acc=judged?Math.round(100*wsum/judged):0;
  $("rTitle").textContent=failed?"Game over":"Song complete";
  $("rScore").textContent=score;$("rAcc").textContent=acc+"%";$("rCombo").textContent=maxCombo;
  $("rP").textContent=cnt.p;$("rG").textContent=cnt.g;$("rO").textContent=cnt.o;
  $("rM").textContent=tiles.filter(k=>k.s===2).length;
  state="idle";M.show("results");
}
function over(){state="over";M.audio.stopAll();results(true)}
async function finish(){
  state="ending";
  await wait(RING_MS);                                 // let the last notes ring out
  if(state!=="ending")return;
  M.show("complete");await wait(PAUSE_MS);              // calm transition and a short pause
  if(state!=="ending")return;
  if(!M.event.done)await M.event.run();             // one-time supplied sequence
  results(false);
}
function pause(){
  if(state!=="play")return;
  state="pause";pausedAt=performance.now();cancelAnimationFrame(raf);
  M.audio.suspend();$("pauseOv").classList.add("on");
}
function resume(){
  if(state!=="pause")return;
  t0p+=performance.now()-pausedAt;$("pauseOv").classList.remove("on");
  M.audio.resume().then(()=>{state="play";raf=requestAnimationFrame(frame)});
}
function quit(){
  state="idle";cancelAnimationFrame(raf);M.audio.stopAll();M.audio.resume();
  $("pauseOv").classList.remove("on");M.show("menu");
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
$("pauseBtn").onclick=pause;$("resume").onclick=resume;$("quit").onclick=quit;
M.game={start,time:songT};
})();
