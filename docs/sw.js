
const prefix='six-month-'+self.registration.scope+'-'
const cacheName=prefix+'e121cb6edd3c9d'
const files=["./apple-touch-icon.png","./icon-192.png","./icon-512.png","./index.html","./licenses.txt","./manifest.webmanifest","./moon.png","./sky1.webp","./sky2.webp","./sky3.webp","./sky4.webp","./sky5.webp","./sky6.webp","./sky7.webp","./station.webp","./assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2","./assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","./assets/index-BCLWL9y0.css","./assets/index-BT7gVSVY.js","./assets/jersey-10-latin-400-normal-B8YT2i2g.woff","./assets/jersey-10-latin-400-normal-DrL73VYW.woff2"]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(cacheName).then(async cache=>{
  const hit=await cache.match(e.request.mode==='navigate'?'./index.html':e.request,{ignoreSearch:true})
  return hit||fetch(e.request)
 }))
})
