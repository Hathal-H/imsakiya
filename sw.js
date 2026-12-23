// Network first so updates arrive; cached copy when offline. Bump V when the file list changes.
const V='imsakiya-10',FILES=['./','index.html','adhan.umd.min.js','quran.js','quran/meta.json','quran/harraz.json','dhikr.js','dhikr.json','quran/quran-uthmani.txt','fonts/amiri-quran-arabic-400-normal.woff2','manifest.webmanifest','icon-192.png','icon-512.png',...['readex-pro-arabic-400','readex-pro-arabic-600','readex-pro-latin-400','readex-pro-latin-600','reem-kufi-arabic-700','reem-kufi-latin-700'].map(f=>`fonts/${f}-normal.woff2`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('imsakiya-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
// no-cache: ask the server each time, so files of two versions are never mixed.
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)).catch(()=>{}));return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())))});
