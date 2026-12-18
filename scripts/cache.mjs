import {readdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&f.name!=='sw.js').map(f=>'./'+(f.parentPath.replaceAll('\\','/')+'/'+f.name).slice(5))
const hash=createHash('sha256')
for(const file of files)hash.update(readFileSync('dist/'+file))
const version=hash.digest('hex').slice(0,14)
writeFileSync('dist/sw.js',`
const prefix='six-month-'+self.registration.scope+'-'
const cacheName=prefix+'${version}'
const files=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(cacheName).then(async cache=>{
  const hit=await cache.match(e.request.mode==='navigate'?'./index.html':e.request,{ignoreSearch:true})
  return hit||fetch(e.request)
 }))
})
`)
