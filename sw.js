const C="mpp-v4",F=["./","index.html","style.css","song.js","audio.js","event.js","game.js","main.js","manifest.json"].concat(["image.png","image1.png","image2.png","image3.png","image4.png","image5.png","image6.png","image7.png","sound.mp3"].map(f=>"assets/"+f));
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));
