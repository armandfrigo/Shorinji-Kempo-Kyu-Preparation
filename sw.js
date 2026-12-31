// Réseau d'abord, copie locale hors ligne. Changer V à chaque nouvelle liste de fichiers.
const V='kempo-12',F=['./','index.html','app.js','data.js','pas.js','audio.js','voix.mp3','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.status===200){const c=r.clone();e.waitUntil(caches.open(V).then(s=>s.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
