const prefix='academic-compass:'+self.registration.scope
const version=prefix+'-2'
const assets='./ index.html style.css app.mjs math.mjs eligibility.mjs policy.mjs simulation.mjs charts.mjs storage.mjs manifest.webmanifest 192.png 512.png'.split(' ')
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets)))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})())
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(version).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}

