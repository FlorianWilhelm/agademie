// Service Worker: macht AGAdemie offline nutzbar.
// Seiten: zuerst aus dem Netz (damit Updates sofort ankommen), sonst aus dem Cache.
// Icons und Schriften: aus dem Cache, im Hintergrund aktualisiert.
const CACHE='agademie-v1';
const CORE=['./','icons/site.webmanifest','icons/favicon.svg','icons/favicon.ico','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png',
  'fonts/barlow-condensed-500.woff2','fonts/barlow-condensed-600.woff2','fonts/barlow-condensed-700.woff2','fonts/source-sans-3.woff2'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(r.mode==='navigate'){ // Seite: zuerst aus dem Netz
    // Die App liegt unter ./, die Lektionsseiten für Suchmaschinen unter ./grundlagen/ bekommen eigene Einträge, damit sie die App im Cache nicht ersetzen
    // Offline und nicht im Cache: Eine Lektionsseite öffnet dieselbe Lektion in der App
    const app=new URL('./',location.href).pathname;
    const key=u.pathname===app||u.pathname===app+'index.html'?'./':u.origin+u.pathname;
    const lesson=(u.pathname.slice(app.length).match(/^grundlagen\/([^/]+)\//)||[])[1];
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(key,c))}return res})
      .catch(()=>caches.match(key).then(hit=>hit||(key==='./'?hit:Response.redirect(new URL(app+'#/grundlagen'+(lesson?'/'+lesson:''),location.origin).href,302)))));
    return;
  }
  if(u.origin!==location.origin) return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque') c.put(r,res.clone());return res});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  })));
});
