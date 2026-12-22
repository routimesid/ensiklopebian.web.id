const prefix='ensiklopebian-shell:'+new URL(self.registration.scope).pathname+':'
const current=prefix+'0e8fdd0aaeccf3f'
const shell=['./','./tema.css','./manifest.webmanifest','./icon-192.png','./icon-512.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(current)
 await cache.addAll(shell.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url),base=self.registration.scope
 if(event.request.method!=='GET'||!u.href.startsWith(base))return
 let name=u.pathname.slice(new URL(base).pathname.length)
 if(name==='index.html')name=''
 if(!shell.includes('./'+name))return
 event.respondWith((async()=>{
   const c=await caches.open(current),key=base+name
   if(name==='tema.css'){
    try{const r=await fetch(event.request);if(r.ok){await c.put(key,r.clone());return r}}catch{}
   }
   return (await c.match(key))||fetch(event.request)
 })())
})
