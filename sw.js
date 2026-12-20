const CACHE='hokkaido-v4';
const PAGES=['./','index.html','packing.html','menu.html','zoo.html','tin.html','crab.html','jingisukan.html'];
const CDN=[
 'https://cdn.tailwindcss.com',
 'https://unpkg.com/react@18/umd/react.production.min.js',
 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
 'https://unpkg.com/@babel/standalone/babel.min.js',
 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700&display=swap'
];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(async c=>{
  await c.addAll(PAGES);
  await Promise.allSettled(CDN.map(u=>c.add(new Request(u,{mode:'no-cors'}))));
 }).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 // Weather + exchange-rate APIs: network only, never serve stale data
 if(u.hostname.includes('jma.go.jp')||u.hostname.includes('api.met.no')||u.hostname.includes('open.er-api.com'))return;
 // Pages: network-first so updates show immediately, cache fallback offline
 if(e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){
  e.respondWith(fetch(e.request).then(r=>{
   const copy=r.clone();
   caches.open(CACHE).then(c=>c.put(e.request,copy));
   return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  return;
 }
 // CDN/fonts/assets: cache-first
 e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{
  const copy=r.clone();
  caches.open(CACHE).then(c=>c.put(e.request,copy));
  return r;
 })));
});
