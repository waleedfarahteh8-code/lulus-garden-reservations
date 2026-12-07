const CACHE='lulus-garden-v22';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./lulus-garden-splash.jpg'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(FILES);
  await self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  const isAppPage=url.origin===self.location.origin&&(url.pathname.endsWith('/')||url.pathname.endsWith('/index.html'));
  if(isAppPage){
    e.respondWith((async()=>{
      try{
        const fresh=await fetch(e.request);
        if(fresh&&fresh.ok){
          const c=await caches.open(CACHE);
          c.put(e.request,fresh.clone());
        }
        return fresh;
      }catch(error){
        return (await caches.match(e.request))||(await caches.match('./index.html'));
      }
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
