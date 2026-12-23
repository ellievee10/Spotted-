const cacheName='spotted-v14'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.add('/'))))
self.addEventListener('fetch',e=>{
 if(e.request.mode==='navigate'&&e.request.method==='GET')e.respondWith(fetch(e.request).catch(()=>caches.match('/')))
})
