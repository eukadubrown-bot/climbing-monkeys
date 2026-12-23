// Rede primeiro; sem internet, usa a última cópia guardada.
const C='monkeys-v2',A=['./','manifest.webmanifest','icon-192.png','assets/fogueira.jpg','assets/titan.woff2','assets/baloo.woff2','assets/kalam.woff2','js/config.js','js/parede.js','js/arte.js','js/som.js','js/jogo.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('monkeys-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const k=r.clone();if(r.ok)e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)));return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
