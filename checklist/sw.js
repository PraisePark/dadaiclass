// 인터넷이 잠깐 끊겨도 열리도록 화면 파일만 보관한다. 기록은 여기에 담지 않는다.
const V='checklist-v3',F=['./','config.js','server.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png',...['dad','mom','bit','on','girl','baby'].flatMap(n=>[`img/${n}.webp`,`img/${n}-act.webp`])];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('checklist-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),own=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if(!own&&!font)return;
  const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return r});
  e.respondWith(font?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
});
