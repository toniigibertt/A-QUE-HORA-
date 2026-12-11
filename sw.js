const V="ahora-v28";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];

self.addEventListener("install",e=>{
 e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});

self.addEventListener("activate",e=>{
 e.waitUntil(
  caches.keys()
   .then(keys=>Promise.all(keys.filter(x=>x!==V).map(x=>caches.delete(x))))
   .then(()=>self.clients.claim())
 );
});

// Stale-while-revalidate para recursos propios: abre al instante sin cobertura y actualiza en segundo plano.
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;

 e.respondWith(
  caches.open(V).then(cache=>
   cache.match(e.request).then(cached=>{
    const net=fetch(e.request).then(res=>{
     if(res&&res.ok&&res.type==="basic"){
      cache.put(e.request,res.clone());
     }
     return res;
    }).catch(()=>null);

    if(cached)return cached;
    return net.then(res=>res||cache.match("index.html"));
   })
  )
 );
});
