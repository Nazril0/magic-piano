(function(){
const M=window.MPP,$=id=>document.getElementById(id);
const KEY="mpp_settings",def={master:80,piano:100,music:45,vib:true};
try{M.settings=Object.assign({},def,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){M.settings=Object.assign({},def)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(M.settings))}catch(e){}};
M.vibrate=p=>{if(M.settings.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
M.show=id=>{document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("on",s.id===id))};
const map={sMaster:"master",sPiano:"piano",sMusic:"music"};
Object.keys(map).forEach(id=>{
  const el=$(id);el.value=M.settings[map[id]];
  el.oninput=()=>{M.settings[map[id]]=+el.value;save();if(M.audio.ctx)M.audio.apply()};
});
$("sVib").checked=M.settings.vib;
$("sVib").onchange=e=>{M.settings.vib=e.target.checked;save();if(e.target.checked)M.vibrate(30)};
$("openSettings").onclick=()=>M.show("settings");
$("back").onclick=()=>M.show("menu");
$("home").onclick=()=>M.show("menu");
let busy=false;
async function play(){
  if(busy)return;busy=true;
  const b=$("play");b.disabled=true;b.textContent="Loading sounds";
  M.audio.init();M.event.prime(); // audio + surprise asset are unlocked by this tap
  await M.audio.preload(M.song.names,p=>{b.textContent="Loading "+Math.round(p*100)+"%"});
  b.textContent="Play";b.disabled=false;busy=false;
  M.game.start();
}
$("play").onclick=play;$("again").onclick=play;
document.addEventListener("contextmenu",e=>e.preventDefault());
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
