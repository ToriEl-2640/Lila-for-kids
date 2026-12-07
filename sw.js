const C='lila-v1';
const FILES=['./','index.html','css/app.css','js/main.js','js/core.js','js/store.js','js/content.js','js/art.js','js/learn.js','js/play.js','js/library.js','js/me.js','js/parent.js','assets/icon.svg','assets/logo.svg','assets/logo-mark.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.concat(['fonts/nunito.woff2']).map(f=>c.add(f).catch(()=>{}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
