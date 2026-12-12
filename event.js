// One-time surprise sequence using the supplied assets (assets/image*.png + assets/sound.mp3)
(function(){
const M=window.MPP,$=id=>document.getElementById(id);
const FR=["image.png","image1.png","image2.png","image3.png","image4.png","image5.png","image6.png","image7.png"];
const imgs=FR.map(f=>{const i=new Image();i.src="assets/"+f;return i});
const au=new Audio("assets/sound.mp3");au.preload="auto";
let buf=null;
function load(){ // decode the supplied mp3 into the running AudioContext (most reliable on Android)
  if(buf||!M.audio.ctx||!window.fetch)return;
  fetch("assets/sound.mp3").then(r=>r.arrayBuffer()).then(a=>M.audio.ctx.decodeAudioData(a)).then(b=>{buf=b}).catch(()=>{});
}
M.event={
  done:false,via:"",
  prime(){ // unlock playback during a user gesture so it can play later
    load();
    au.muted=true;const p=au.play();
    const ok=()=>{au.pause();au.currentTime=0;au.muted=false};
    if(p&&p.then)p.then(ok).catch(()=>{au.muted=false});else ok();
  },
  run(){
    this.done=true; // never repeats
    return new Promise(res=>{
      const el=$("scare"),im=$("scareImg");let i=0;
      im.src=imgs[0].src;el.hidden=false;el.classList.add("on");
      const c=M.audio.ctx;
      if(buf&&c){c.resume();const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;g.gain.value=1;s.connect(g);g.connect(c.destination);s.start();M.event.via="webaudio";}
      else{au.muted=false;au.volume=1;au.currentTime=0;const p=au.play();if(p&&p.catch)p.catch(()=>{});M.event.via="element";}
      M.vibrate([180,60,180,60,320]);
      const tick=setInterval(()=>{im.src=imgs[++i%imgs.length].src},85);
      setTimeout(()=>{clearInterval(tick);el.classList.remove("on");el.hidden=true;res()},Math.max(2500,(au.duration||2.43)*1000+150));
    });
  }
};
})();
