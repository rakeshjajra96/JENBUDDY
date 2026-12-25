/* The page opens at once from the copy on the phone. A new version is fetched behind the screen, checked, and only then takes the old one's place. */
const C='jen-pwa-202612251903',V=C.slice(-12).replace(/(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)/,'$3.$2.$1 $4:$5'),PAGE='./index.html',FILES=['./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const get=async(u,o)=>{try{const r=await fetch(u,o);return r.ok?await r.text():''}catch(x){return ''}},good=t=>t.includes("APP_VERSION = '"+V+"'")&&/<\/html>\s*$/.test(t);
  let t=await get('./',{cache:'force-cache'});if(!good(t))t=await get(PAGE+'?v='+C,{cache:'reload'});             // the page just downloaded is not downloaded a second time
  if(!good(t))throw new Error('the new page is not complete yet');      // half a download, or an older copy on the way: tried again next time
  const c=await caches.open(C);await c.put(PAGE,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  await Promise.all(FILES.map(f=>c.add(f).catch(()=>{})));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^jen-pwa-/.test(x)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==self.location.origin||q.cache==='no-store'||q.cache==='reload')return;
  const page=q.mode==='navigate'&&/(\/|\/index\.html)$/.test(u.pathname);if(q.mode==='navigate'&&!page)return;
  e.respondWith(caches.open(C).then(c=>c.match(page?PAGE:q,{ignoreSearch:true})).then(m=>m||fetch(q).then(r=>{if(page&&r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(PAGE,k)))}return r})))});
