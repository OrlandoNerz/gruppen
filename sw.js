/* ShakeItUp: Start ohne Internet. Erst das Netz fragen (höchstens 3 s), sonst die gespeicherte Fassung nehmen. */
const C="gruppen-app";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(async c=>{await c.add(new Request("./",{cache:"reload"}));for(const f of ["icon.png","anleitung.html"])await c.add(new Request(f,{cache:"reload"})).catch(()=>{})}));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url),base=new URL(self.registration.scope);
  if(e.request.method!=="GET"||u.origin!==base.origin)return;
  const f=u.pathname.startsWith(base.pathname)?u.pathname.slice(base.pathname.length):null;
  const key={"":"./","index.html":"./","anleitung.html":"anleitung.html","icon.png":"icon.png"}[f];
  if(!key||(key!=="icon.png"&&e.request.mode!=="navigate"))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    const net=fetch(e.request,{cache:"no-cache"}).then(async r=>{if(r.ok&&!r.redirected)await c.put(key,r.clone());return r});
    if(!old)return net;
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.then(r=>r.ok?r:old),new Promise(r=>setTimeout(r,3000,old))]).catch(()=>old);
  })());
});
