const C='turnos-v2';
const F=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 e.respondWith(new Promise(resolve=>{
  let done=false;
  const fromCache=()=>caches.match(e.request).then(m=>m||caches.match('./index.html'));
  const finish=r=>{if(!done&&r){done=true;resolve(r)}};
  const timer=setTimeout(()=>{fromCache().then(finish)},3000);
  fetch(e.request).then(r=>{clearTimeout(timer);if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}finish(r)})
   .catch(()=>{clearTimeout(timer);fromCache().then(r=>{if(r)finish(r);else if(!done){done=true;resolve(Response.error())}})});
 }));
});
