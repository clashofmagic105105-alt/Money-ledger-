const CACHE='ledger-1';
const SDK=['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/12.19.0/firebase-${n}-compat.js`);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{
  await c.addAll(['./','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'].map(u=>new Request(u,{cache:'reload'})).slice(0,1));
  await Promise.allSettled(['manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'].map(u=>c.add(u)));
  await Promise.allSettled(SDK.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'}))));
}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ledger-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(SDK.includes(r.url)){e.respondWith(caches.match(r.url).then(hit=>hit||fetch(r).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(r.url,copy));return res})));return}
  if(u.origin!==location.origin||!r.url.startsWith(self.registration.scope))return;
  const page=r.mode==='navigate';
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(page?'./':r,copy))}return res})
    .catch(()=>caches.match(page?'./':r,{ignoreSearch:true}).then(hit=>hit||Response.error())));
});
