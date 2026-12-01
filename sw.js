// Offline cache. Bump VERSION when you publish a new release.
const VERSION='v1';
const CORE=['./','index.html','imports.json','manifest.webmanifest','assets/logo-64.png','assets/logo-192.png','assets/logo-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  const same=url.origin===location.origin;
  const fonts=/fonts\.(googleapis|gstatic)\.com$/.test(url.host);
  if(!same&&!fonts) return;
  const fresh=same&&(req.mode==='navigate'||/\.(html|json)$/.test(url.pathname)||url.pathname.endsWith('/'));
  if(fresh){ // network first so updates arrive, cache as fallback offline
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));return r;}).catch(()=>caches.match(req).then(m=>m||caches.match('index.html'))));
  } else { // images, fonts: cache first
    e.respondWith(caches.match(req).then(m=>m||fetch(req).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));}return r;})));
  }
});
