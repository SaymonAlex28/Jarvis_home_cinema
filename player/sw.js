const CACHE='jarvis-family-player-v2.4';
const FILES=['./','./index.html','../firebase-config.js','../shared.js?v=2.4','../media.js?v=2.4','../vendor/hls.min.js','../firebase-bridge.js?v=2.4','./style.css?v=2.4','./catalog.js','./app.js?v=2.4','./manifest.webmanifest?v=2.4','./icons/icon-192.png','./icons/icon-512.png','./thumbs/4GskjSBw9lA.jpg','./thumbs/7ICl3sPny94.jpg','./thumbs/8KYUSLtXJyo.jpg','./thumbs/8tJPKSz6Gaw.jpg','./thumbs/9rdmVRxrdQg.jpg','./thumbs/CLjLLHDUiiA.jpg','./thumbs/DZHXRy-FTuM.jpg','./thumbs/Fn4drQXNd6U.jpg','./thumbs/L9HATyYkZLs.jpg','./thumbs/M9cGHdVbNXI.jpg','./thumbs/TQ8onQu5QKY.jpg','./thumbs/X7GuhjGZ-xs.jpg','./thumbs/Xqsa4u00GXM.jpg','./thumbs/hR-1QGMK75c.jpg','./thumbs/kUNy3NrxZAc.jpg','./thumbs/uUVd9j543s8.jpg','./thumbs/v2nrFBSPHgg.jpg','./thumbs/vcGC2JDh-pc.jpg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(f=>new Request(new URL(f,self.registration.scope),{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jarvis-family-player-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'&&url.href.startsWith(self.registration.scope)){event.respondWith(fetch(event.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return}
 // Only cache our shell; never intercept video, ads, or external content.
 if(url.href===new URL('../firebase-config.js',self.registration.scope).href){event.respondWith(caches.open(CACHE).then(async c=>{try{const r=await fetch(event.request);if(r.ok)await c.put(event.request,r.clone());return r}catch{return c.match(event.request)}}));return;}
 if(FILES.some(f=>new URL(f,self.registration.scope).href===url.href))event.respondWith(caches.open(CACHE).then(c=>c.match(event.request)).then(hit=>hit||fetch(event.request)));
});
