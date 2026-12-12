// "Potong Bebek" - transcribed from the supplied not angka sheet (2/4, do = C, 92 BPM, 24 bars)
(function(){
const M=window.MPP=window.MPP||{};
const BPM=92,SPB=60/BPM;
// [notes of the bar, chord]; each bar = 2 beats. "G4:.5" = note:beats
const L1=[
 ["G4:.5 G4:.5 C5:.5 C5:.5","C"],["C5:1 C5:1","C"],["B4:.5 C5:.5 D5:.5 B4:.5","G"],["C5:1 C5:1","C"],
 ["G4:.5 G4:.5 C5:.5 D5:.5","C"],["E5:1 E5:1","C"],["D5:.5 E5:.5 F5:.5 D5:.5","G"],["E5:1 E5:1","C"]];
const L2=end=>[
 ["F5:1 A5:.5 F5:.5","F"],["D5:1 F5:1","F"],["E5:1 G5:.5 E5:.5","C"],["C5:1 E5:1","C"],
 ["D5:.5 E5:.5 F5:.5 D5:.5","G"],["B4:.5 G4:.5 A4:.5 B4:.5","G"],["C5:1 E5:1","C"],[end,"C"]];
const bars=[].concat(L1,L2("G5:2"),L2("C5:2"));
const CH={C:["C3","C4","E4","G4"],G:["G2","B3","D4","G4"],F:["F2","A3","C4","F4"]};
const notes=[],accomp=[],names=new Set();
let lane=1,i=0;
bars.forEach((b,bi)=>{
  const t0=bi*2;let beat=t0;
  b[0].split(" ").forEach(tok=>{
    const [n,d]=tok.split(":");
    lane=(lane+1+((i*5+(i>>2))%3))%4;
    notes.push({t:beat*SPB,n,lane,d:+d});names.add(n);beat+=+d;i++;
  });
  const c=CH[b[1]];
  accomp.push({t:t0*SPB,n:c[0],g:.55});
  [1,2,3,2].forEach((x,k)=>accomp.push({t:(t0+k*.5)*SPB,n:c[x],g:.2}));
  c.forEach(n=>names.add(n));
});
M.song={title:"Potong Bebek",notes,accomp,names:[...names],length:bars.length*2*SPB};
})();
