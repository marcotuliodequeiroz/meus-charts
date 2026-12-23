/* Fit Marco: guarda os arquivos do app para abrir sem internet. Com internet, a versão nova sempre vem primeiro. */
const C='fit-marco-3';
const FILES=['./','manifest.json','icon-180.png','icon-192.png','dieta.js?v=3','alimentos.js?v=3','foto.js?v=3','olho.js?v=3','ia/motor.wasm?v=3','ia/rotulos.json?v=3','barlow-condensed-latin-600-normal.woff2','barlow-condensed-latin-800-normal.woff2','barlow-condensed-latin-800-italic.woff2','../fonts/inter-latin-wght-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(f=>c.add(new Request(f,{cache:'no-cache'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fit-marco-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin)return;
  if(/\/ia\/olho-\d+\.bin$/.test(u.pathname))return;      // modelo da foto (40 MB): quem baixa e guarda é o foto.js, em 'fit-foto-1'
  const nav=r.mode==='navigate',id=nav?new URL('./',self.registration.scope).href:u.href;
  e.respondWith((async()=>{
    const c=await caches.open(C),hit=await c.match(id);
    if(hit&&/\.(woff2|png)$/.test(u.pathname))return hit;
    const net=fetch(nav?id:u.href,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(id,x.clone()).catch(()=>{});return x});
    if(!hit)return net;
    const espera=new Promise(ok=>setTimeout(ok,4000,hit));
    return Promise.race([net.then(x=>x.ok?x:hit),espera]).catch(()=>hit);
  })());
});
