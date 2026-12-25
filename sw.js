// オフラインでも遊べるようにするためのキャッシュ設定（v3）
const CACHE='pk-shootout-v3i';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pk-shootout-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const put=res=>{ if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));} return res; };
  // ゲーム本体は通信できるときは最新版を取りに行き、できないときは保存済みを使う
  if(e.request.mode==='navigate'){ e.respondWith(fetch(e.request).then(put).catch(()=>caches.match(e.request).then(h=>h||caches.match('./index.html')))); return; }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(put)));
});
