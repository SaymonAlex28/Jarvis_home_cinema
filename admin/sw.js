const CACHE='jarvis-family-admin-v2.4';
const FILES=['./','./index.html','./style.css?v=2.4','./admin.js?v=2.4','./manifest.webmanifest?v=2.4','./icons/icon-192.png','./icons/icon-512.png','../firebase-config.js','../shared.js?v=2.4','../media.js?v=2.4','../vendor/hls.min.js','../firebase-bridge.js?v=2.4','../player/catalog.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(new URL(f,self.registration.scope),{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jarvis-family-admin-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'&&u.href.startsWith(self.registration.scope)){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return}
 if(!FILES.some(f=>new URL(f,self.registration.scope).href===u.href))return;
 e.respondWith(caches.open(CACHE).then(async c=>{if(u.href===new URL('../firebase-config.js',self.registration.scope).href){try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}catch{return c.match(e.request)}}return (await c.match(e.request))||fetch(e.request)}));
});
